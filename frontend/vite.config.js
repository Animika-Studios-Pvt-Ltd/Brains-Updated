import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import fs from "fs";
import path from "path";
import { createRequire } from "module";
import { fileURLToPath } from "url";

const require = createRequire(import.meta.url);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const siteFilesPath = path.resolve(__dirname, "../scripts/site-files.cjs");
const websiteDir = path.resolve(__dirname, "../website");

function hospitalSitePlugin() {
  if (!fs.existsSync(siteFilesPath)) {
    return null;
  }
  const {
    isSpaPath,
    isViteInternal,
    mimeType,
    resolveSafeFile,
  } = require(siteFilesPath);

  return {
    name: "brains-hospital-site",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const urlPath = req.url || "/";

        if (isViteInternal(urlPath)) return next();

        if (isSpaPath(urlPath)) {
          const query = urlPath.includes("?") ? `?${urlPath.split("?")[1]}` : "";
          req.url = `/index.html${query}`;
          return next();
        }

        const filePath = resolveSafeFile(websiteDir, urlPath);
        if (!filePath) return next();

        res.statusCode = 200;
        res.setHeader("Content-Type", mimeType(filePath));
        fs.createReadStream(filePath).pipe(res);
      });
    },
  };
}

export default defineConfig({
  plugins: [hospitalSitePlugin(), react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    host: true,
    port: 5173,
  },
});
