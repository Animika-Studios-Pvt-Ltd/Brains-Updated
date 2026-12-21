const fs = require("fs");
const http = require("http");
const path = require("path");
const {
  isSpaPath,
  isApiPath,
  mimeType,
  resolveSafeFile,
} = require("./scripts/site-files.cjs");

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || "0.0.0.0";
const BACKEND_ORIGIN = process.env.BACKEND_URL || "http://127.0.0.1:8000";
const websiteDir = path.join(__dirname, "website");
const frontendDist = path.join(__dirname, "frontend", "dist");

function sendFile(res, filePath) {
  res.writeHead(200, { "Content-Type": mimeType(filePath) });
  fs.createReadStream(filePath).pipe(res);
}

function proxyToBackend(req, res) {
  const target = new URL(req.url, BACKEND_ORIGIN);
  const headers = { ...req.headers, host: target.host };
  const proxyReq = http.request(
    {
      hostname: target.hostname,
      port: target.port,
      path: req.url,
      method: req.method,
      headers,
    },
    (proxyRes) => {
      res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
      proxyRes.pipe(res);
    }
  );

  proxyReq.on("error", () => {
    res.writeHead(502, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ success: false, message: "Backend is unavailable" }));
  });

  req.pipe(proxyReq);
}

const server = http.createServer((req, res) => {
  const urlPath = req.url || "/";

  if (isApiPath(urlPath)) {
    proxyToBackend(req, res);
    return;
  }

  if (isSpaPath(urlPath)) {
    const spaIndex = path.join(frontendDist, "index.html");
    if (fs.existsSync(spaIndex)) {
      sendFile(res, spaIndex);
      return;
    }
    res.writeHead(503, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Appointment app is not built. Run npm run build first.");
    return;
  }

  const frontendFile = resolveSafeFile(frontendDist, urlPath);
  if (frontendFile) {
    sendFile(res, frontendFile);
    return;
  }

  const websiteFile = resolveSafeFile(websiteDir, urlPath);
  if (websiteFile) {
    sendFile(res, websiteFile);
    return;
  }

  res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Not found");
});

server.listen(PORT, HOST, () => {
  console.log(`Brains Hospital running at http://localhost:${PORT}`);
  console.log(`API proxy -> ${BACKEND_ORIGIN}`);
});
