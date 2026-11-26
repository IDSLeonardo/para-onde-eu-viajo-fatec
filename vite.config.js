import { defineConfig } from "vite";

// base: './' garante caminhos relativos no dist/ para funcionar no Capacitor e em subpastas
export default defineConfig({
  base: "./",
});
