import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { createContentAssets } from "./contentAssets.js";

// Publish the same content in development and in static Amplify builds.
function publishedContent(): Plugin {
  const assets = createContentAssets();
  return {
    name: "published-content",
    generateBundle() {
      for (const [fileName, source] of assets) this.emitFile({ type: "asset", fileName, source });
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = (req.url ?? "").split("?")[0];
        const legacy = url.replace(/^\/api\/sites(?=\/|$)/, "/content/sites").replace(/\/$/, "");
        const key = legacy.startsWith("/content/") ? legacy.slice(1) + (legacy.endsWith(".json") ? "" : ".json") : "";
        if (req.method === "GET" && key) {
          const content = assets.get(key);
          res.setHeader("Content-Type", "application/json");
          res.statusCode = content ? 200 : 404;
          res.end(content ?? JSON.stringify({
            error: "SITE_NOT_FOUND",
            message: "No published heritage site matches the requested identifier.",
          }));
          return;
        }
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), publishedContent()],
  build: { outDir: "dist", sourcemap: true },
});
