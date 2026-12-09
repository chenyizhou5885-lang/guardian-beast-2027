FROM node:22-slim AS build
WORKDIR /app
ARG VITE_API_MODE=real
COPY frontend/package*.json frontend/
RUN cd frontend && npm ci --no-audit --no-fund
COPY server/package*.json server/
RUN cd server && npm ci --no-audit --no-fund
COPY frontend frontend
COPY server server
RUN cd frontend && STANDALONE_BUILD=true VITE_API_MODE=$VITE_API_MODE npm run build
RUN cd server && npm run build && npm prune --omit=dev

FROM node:22-slim
ENV NODE_ENV=production PORT=8787 DATA_DIR=/app/data FRONTEND_DIST=/app/frontend/dist/output
WORKDIR /app
COPY --from=build /app/server/node_modules server/node_modules
COPY --from=build /app/server/dist server/dist
COPY --from=build /app/server/package.json server/package.json
COPY --from=build /app/frontend/dist/output frontend/dist/output
RUN mkdir -p /app/data && chown -R node:node /app
USER node
EXPOSE 8787
HEALTHCHECK --interval=30s --timeout=5s CMD node -e "fetch('http://127.0.0.1:8787/api/health').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
CMD ["node", "server/dist/index.js"]
