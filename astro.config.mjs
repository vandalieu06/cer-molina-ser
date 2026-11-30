// @ts-check
import { defineConfig } from "astro/config";

import node from "@astrojs/node";
import tailwindcss from "@tailwindcss/vite";

// GitHub Pages (por defecto) usa el subpath; en Docker se compila con BASE_PATH="/".
// Se usa `||` y no `??` porque una variable vacía también debe caer al default.
const base = process.env.BASE_PATH || "/cer-molina-ser";
const site = process.env.SITE_URL || "https://vandalieu06.github.io";

// El backoffice necesita renderizado bajo demanda, así que el adaptador de Node
// está siempre presente. Para que GitHub Pages y Docker sigan publicando solo la
// web pública, el cliente estático se queda en dist/ y el servidor SSR va a
// dist-server/ (ignorado por Git y fuera del artefacto de Pages).
// https://<username>.github.io/<my-repo>
// https://astro.build/config
export default defineConfig({
  vite: {
    plugins: [tailwindcss()],
  },
  site,
  base,
  adapter: node({ mode: "standalone" }),
  build: {
    client: ".",
    server: "../dist-server",
  },
  session: false,
  devToolbar: {
    enabled: false,
  },
  security: {
    checkOrigin: true,
  },
});
