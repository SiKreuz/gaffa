FROM --platform=$BUILDPLATFORM oven/bun:1.4.5@sha256:3aa040e5445efa09d75bb428a64ba50db13e2b3ac9b6b0c7f145615f62b2ee18 AS build
WORKDIR /app
COPY package.json bun.lock bunfig.toml ./
COPY packages/ui/package.json ./packages/ui/
COPY patches ./patches
RUN bun install --frozen-lockfile
COPY . .
RUN bunx vp run build

FROM --platform=$BUILDPLATFORM oven/bun:1.4.5@sha256:3aa040e5445efa09d75bb428a64ba50db13e2b3ac9b6b0c7f145615f62b2ee18 AS deps
ARG TARGETARCH
WORKDIR /app
COPY package.json bun.lock bunfig.toml ./
COPY packages/ui/package.json ./packages/ui/
COPY patches ./patches
RUN bun install --frozen-lockfile --production --ignore-scripts --os=linux \
  --cpu=$([ "$TARGETARCH" = amd64 ] && echo x64 || echo "$TARGETARCH")
RUN mkdir /data

FROM oven/bun:1.4.5-slim@sha256:b780593f3e10918cbdaec3d5a08d52224b9198069a65eb47812085c2ec007643
WORKDIR /app
ENV NODE_ENV=production DATA_DIR=/data PORT=3000 PRISMA_DISABLE_TELEMETRY=1
COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/build ./build
COPY prisma ./prisma
COPY prisma.config.ts package.json ./
COPY --from=deps --chown=bun:bun /data /data
USER bun
VOLUME /data
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD ["bun", "-e", "fetch('http://localhost:3000/healthz').then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
CMD ["sh", "-c", "bunx --bun prisma db migrate --no-advance-ref && exec bun ./build/index.js"]
