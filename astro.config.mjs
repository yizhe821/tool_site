import cloudflare from "@astrojs/cloudflare";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, sessionDrivers } from "astro/config";

export default defineConfig({
  output: "server",
  adapter: cloudflare({
    imageService: "compile",
    platformProxy: {
      enabled: true
    }
  }),
  integrations: [react()],
  session: {
    driver: sessionDrivers.memory()
  },
  vite: {
    plugins: [tailwindcss()]
  }
});
