import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";

export default defineConfig({
  site: "https://kipu360.github.io",
  output: "static",
  trailingSlash: "always",
  build: { format: "directory" },
  integrations: [
    starlight({
      title: "Kipu360 docs",
      defaultLocale: "root",
      locales: {
        root: { label: "Español", lang: "es" },
        en: { label: "English", lang: "en" },
      },
      sidebar: [{ label: "Docs", autogenerate: { directory: "docs" } }],
      customCss: ["./src/styles/docs.css"],
      disable404Route: true,
    }),
  ],
});
