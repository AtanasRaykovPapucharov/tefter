// Quasar CLI (app-vite v3) configuration
// https://v2.quasar.dev/quasar-cli-vite/quasar-config-file
import { defineConfig } from "@quasar/app-vite";
import { fileURLToPath } from "node:url";

// Every built file, listed in precache.json, so public/sw.js can save the whole
// book on the first visit and every page opens offline, not only the visited ones.
const precacheList = () => ({
  name: "tefter-precache-list",
  apply: "build",
  generateBundle(_, bundle) {
    const files = Object.keys(bundle)
      .filter((f) => !f.endsWith(".map"))
      .sort();
    this.emitFile({
      type: "asset",
      fileName: "precache.json",
      source: JSON.stringify(files),
    });
  },
});

export default defineConfig((ctx) => ({
  boot: ["gbh", "fonts", "i18n", "pwa"],
  css: ["app.scss"],
  extras: ["material-icons"],

  build: {
    // <gbh-hub-link> е custom element от gamebookhub.com/embed/hub-link.js
    viteVuePluginOptions: {
      template: { compilerOptions: { isCustomElement: (tag) => tag.startsWith('gbh-') } }
    },
    target: {
      browser: ["es2022", "firefox115", "chrome115", "safari15"],
      node: "node20",
    },
    vueRouterMode: "history",
    publicPath: "/theledger/",
    alias: {
      layouts: ctx.appPaths.resolve.app("src/layouts"),
      pages: ctx.appPaths.resolve.app("src/pages"),
      src: ctx.appPaths.resolve.app("src"),
      components: ctx.appPaths.resolve.app("src/components"),
      boot: ctx.appPaths.resolve.app("src/boot"),
      stores: ctx.appPaths.resolve.app("src/stores"),
    },
    extendViteConf(viteConf) {
      viteConf.plugins = [...(viteConf.plugins || []), precacheList()];
    },
    vitePlugins: [
      [
        "@intlify/unplugin-vue-i18n/vite",
        {
          ssr: ctx.modeName === "ssr",
          include: [fileURLToPath(new URL("./src/i18n", import.meta.url))],
        },
      ],
    ],
  },

  devServer: { open: false, port: 9100 },

  framework: {
    config: {
      dark: true,
      brand: {
        primary: "#c9a24c",
        secondary: "#e9e2cf",
        accent: "#6cbf94",
        dark: "#141731",
        "dark-page": "#141731",
        positive: "#6cbf94",
        negative: "#d8705f",
        info: "#8fb3e8",
        warning: "#e3b25b",
      },
      notify: { position: "top", timeout: 3500 },
    },
    lang: "bg",
    plugins: ["Notify", "Dialog", "LocalStorage"],
  },

  animations: [],
}));
