import { env } from "@lib/env";

interface IdentityErrorBody {
  error?: { message?: string };
}

interface SignInResponse {
  idToken: string;
  localId: string;
  email: string;
  displayName?: string;
  expiresIn: string;
}

export class IdentityError extends Error {
  readonly code: string;

  constructor(message: string, code = "unknown") {
    super(message);
    this.name = "IdentityError";
    this.code = code;
  }
}

const IDENTITY_URL = "https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword";

/**
 * Login con Firebase Auth por REST (Identity Toolkit).
 * No se usa el SDK de cliente: el navegador nunca recibe configuración de Firebase.
 */
export async function signInWithPassword(email: string, password: string): Promise<SignInResponse> {
  const apiKey = env("FIREBASE_WEB_API_KEY");
  const response = await fetch(`${IDENTITY_URL}?key=${encodeURIComponent(apiKey)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, returnSecureToken: true }),
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as IdentityErrorBody;
    const code = body.error?.message ?? "UNKNOWN";
    throw new IdentityError("No se ha podido iniciar sesión.", code);
  }

  return (await response.json()) as SignInResponse;
}

/** Mensaje genérico: no revela si el correo existe. */
export function publicLoginMessage(code: string): string {
  switch (code) {
    case "TOO_MANY_ATTEMPTS_TRY_LATER":
      return "Demasiados intentos. Espera unos minutos y vuelve a probar.";
    case "EMAIL_NOT_FOUND":
    case "INVALID_PASSWORD":
    case "INVALID_LOGIN_CREDENTIALS":
      return "Correo o contraseña incorrectos.";
    case "USER_DISABLED":
      return "Esta cuenta está desactivada. Habla con administración.";
    default:
      return "No se ha podido iniciar sesión. Vuelve a intentarlo.";
  }
}
