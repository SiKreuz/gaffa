FROM --platform=$BUILDPLATFORM oven/bun:1.4.4@sha256:1d22548f177f4ff38e0c15baa3c2c46c6c2060ba2d1bc573bb4720b407548f1d AS build
WORKDIR /app
COPY package.json bun.lock bunfig.toml ./
COPY packages/ui/package.json ./packages/ui/
COPY patches ./patches
RUN bun install --frozen-lockfile
COPY . .
RUN bunx vp run build

FROM --platform=$BUILDPLATFORM oven/bun:1.4.4@sha256:1d22548f177f4ff38e0c15baa3c2c46c6c2060ba2d1bc573bb4720b407548f1d AS deps
ARG TARGETARCH
WORKDIR /app
COPY package.json bun.lock bunfig.toml ./
COPY packages/ui/package.json ./packages/ui/
COPY patches ./patches
RUN bun install --frozen-lockfile --production --ignore-scripts --os=linux \
  --cpu=$([ "$TARGETARCH" = amd64 ] && echo x64 || echo "$TARGETARCH")
RUN mkdir /data

FROM oven/bun:1.4.4-slim@sha256:1846adf22496bd711036aae8be147e57bdebbaea2e5264e3e0b5af1db187d9a4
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
CMD ["sh", "-c", "bunx --bun prisma db migrate && exec bun ./build/index.js"]
