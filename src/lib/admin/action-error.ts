import { isInputError } from "astro:actions";

/** Mensaje legible para un error de acción, sin volcar el JSON de validación. */
export function actionErrorMessage(error: unknown, fallback = "No se ha podido guardar."): string {
  if (!error) return "";

  if (isInputError(error)) {
    return "Revisa los campos del formulario.";
  }

  if (typeof error === "object" && error !== null && "message" in error) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string" && message && !message.startsWith("Failed to validate")) {
      return message;
    }
  }

  return fallback;
}
