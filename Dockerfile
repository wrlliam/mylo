# Node, not bun: bun crashes on CPUs without AVX2, which includes default Proxmox VMs.
FROM node:24-alpine AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json ./
# shortcut: npm resolves versions fresh because only bun.lock is committed, commit a package-lock.json for exact rebuilds.
RUN npm install --no-audit --no-fund
COPY . .
# Placeholders: the build checks these are set but never uses them. The real ones come from compose.
RUN DATABASE_URL=postgresql://build BETTER_AUTH_URL=http://build BETTER_AUTH_SECRET=build npm run build

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0 UPLOAD_DIR=/data/uploads
# tzdata makes the TZ setting work.
RUN apk add --no-cache tzdata && mkdir -p /data/uploads && chown node:node /data/uploads
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
USER node
EXPOSE 3000
VOLUME /data/uploads
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s CMD wget -qO /dev/null http://127.0.0.1:3000/login || exit 1
CMD ["node", "server.js"]
