const fs = require("fs");
const path = require("path");

const SPA_PREFIXES = [
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/admin",
  "/super-admin",
  "/patient",
  "/doctor",
  "/receptionist",
];

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".pdf": "application/pdf",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".map": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json",
};

function pathnameOf(urlPath) {
  return decodeURIComponent(String(urlPath || "/").split("?")[0] || "/");
}

function isSpaPath(urlPath) {
  const p = pathnameOf(urlPath);
  return SPA_PREFIXES.some((prefix) => p === prefix || p.startsWith(`${prefix}/`));
}

function isViteInternal(urlPath) {
  const p = pathnameOf(urlPath);
  return (
    p.startsWith("/@") ||
    p === "/src" ||
    p.startsWith("/src/") ||
    p.startsWith("/node_modules/")
  );
}

function isApiPath(urlPath) {
  const p = pathnameOf(urlPath);
  return p === "/health" || p.startsWith("/api/") || p === "/api" || p.startsWith("/uploads/");
}

function mimeType(filePath) {
  return MIME_TYPES[path.extname(filePath).toLowerCase()] || "application/octet-stream";
}

function resolveSafeFile(rootDir, urlPath) {
  const root = path.resolve(rootDir);
  const raw = pathnameOf(urlPath);
  const relative = raw === "/" ? "index.html" : raw.replace(/^\/+/, "");
  const candidate = path.resolve(root, relative);
  if (candidate !== root && !candidate.startsWith(root + path.sep)) {
    return null;
  }

  const tryFile = (filePath) => {
    try {
      if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) return filePath;
    } catch {
      return null;
    }
    return null;
  };

  if (fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) {
    const indexFile = tryFile(path.join(candidate, "index.html"));
    if (indexFile) return indexFile;
  }

  const exact = tryFile(candidate);
  if (exact) return exact;

  if (!path.extname(candidate)) {
    const htmlFile = tryFile(`${candidate}.html`);
    if (htmlFile) return htmlFile;
  }

  return null;
}

module.exports = {
  SPA_PREFIXES,
  isSpaPath,
  isViteInternal,
  isApiPath,
  mimeType,
  resolveSafeFile,
};
