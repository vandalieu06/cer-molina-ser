// @ts-check
import { defineConfig } from "astro/config";

import node from "@astrojs/node";
import vercel from "@astrojs/vercel";
import tailwindcss from "@tailwindcss/vite";

// Vercel y local comparten la misma raíz. `BASE_PATH` queda solo como override
// para un hosting bajo subpath; no hay herencia de GitHub Pages.
const isVercel = process.env.VERCEL === "1";
const rawBase = process.env.BASE_PATH || "/";
const base = rawBase === "/" ? "/" : rawBase.replace(/\/+$/, "");
const site =
  process.env.SITE_URL ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:4321");

// El backoffice necesita renderizado bajo demanda. En local se usa el adaptador
// de Node y el cliente estático queda en dist/ con el servidor en dist-server/.
// En Vercel manda @astrojs/vercel: no se fijan build.client/build.server porque
// el adaptador genera .vercel/output.
// https://astro.build/config
export default defineConfig({
  vite: {
    plugins: [tailwindcss()],
  },
  site,
  base,
  adapter: isVercel ? vercel({ imageService: false }) : node({ mode: "standalone" }),
  ...(isVercel
    ? {}
    : {
        build: {
          client: ".",
          server: "../dist-server",
        },
      }),
  session: false,
  devToolbar: {
    enabled: false,
  },
  security: {
    checkOrigin: true,
  },
});
