FROM node:22-alpine

WORKDIR /app

COPY package.json bun.lock* ./
# bun.lock is the source of truth for this repo; npm resolves the same ranges.
# --legacy-peer-deps keeps npm from aborting on peer-range skew between Vite,
# the React plugin and the PWA plugin.
RUN npm install --no-audit --no-fund --legacy-peer-deps

COPY . .
RUN npm run build

ENV NODE_ENV=production
ENV PORT=3000
ENV SQLITE_DB_PATH=/data/node-meta.sqlite

VOLUME ["/data"]
EXPOSE 3000 41234/udp

CMD ["npx", "tsx", "server.ts"]
