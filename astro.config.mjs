import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

const LEGACY_REDIRECT_PATHS = new Set([
  "/My-Desk-Setup/",
  "/What's-this-blog-gonna-be-about/",
  "/Sending-asynchronous-requests-after-leaving-a-page/",
  "/Succinctconcise-syntax-for-optional-object-keys-in-ES6/",
  "/Leveraging-React-Helmet-to-Boost-the-SEO-Score-for-Your-React-Single-Page-Applications/",
  "/TMux-saving-the-day-in-2020-A-Step-By-Step-Guide/",
  "/404/",
  "/admin/",
]);

export default defineConfig({
  site: "https://amrsekilly.com",
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => {
        const pathname = decodeURIComponent(new URL(page).pathname);
        return !LEGACY_REDIRECT_PATHS.has(pathname);
      },
      serialize: (item) => ({
        ...item,
        lastmod: new Date().toISOString(),
      }),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
  markdown: {
    shikiConfig: {
      themes: {
        light: "github-light",
        dark: "github-dark",
      },
      defaultColor: false,
    },
  },
});
