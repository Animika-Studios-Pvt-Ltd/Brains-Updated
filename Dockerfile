# Stage 1: Build the React + Vite frontend
FROM node:22-alpine AS builder
WORKDIR /app

COPY scripts ./scripts
COPY frontend/package.json frontend/package-lock.json* ./frontend/
WORKDIR /app/frontend
RUN if [ -f package-lock.json ]; then npm ci; else npm install --no-audit --no-fund; fi

COPY frontend ./
RUN npm run build

# Stage 2: Serve both website (/) and React app (/login, /admin, /patient, etc.) with nginx
FROM nginx:alpine
RUN rm -rf /usr/share/nginx/html/*
COPY website /usr/share/nginx/html/website
COPY --from=builder /app/frontend/dist /usr/share/nginx/html/app
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]
