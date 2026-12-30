FROM --platform=$BUILDPLATFORM oven/bun:1.5.0@sha256:01967713f1169462f5d7a800801b3371a1061262bb44b9425a9049cee5d8eed8 AS build
WORKDIR /app
COPY package.json bun.lock bunfig.toml ./
COPY packages/ui/package.json ./packages/ui/
COPY patches ./patches
RUN bun install --frozen-lockfile
COPY . .
RUN bunx vp run build

FROM --platform=$BUILDPLATFORM oven/bun:1.5.0@sha256:01967713f1169462f5d7a800801b3371a1061262bb44b9425a9049cee5d8eed8 AS deps
ARG TARGETARCH
WORKDIR /app
COPY package.json bun.lock bunfig.toml ./
COPY packages/ui/package.json ./packages/ui/
COPY patches ./patches
RUN bun install --frozen-lockfile --production --ignore-scripts --os=linux \
  --cpu=$([ "$TARGETARCH" = amd64 ] && echo x64 || echo "$TARGETARCH")
RUN mkdir /data

FROM oven/bun:1.5.0-slim@sha256:87bb0c95059d336a4f0eeb75385e4035a6027e7323ac0d91587c2fa83e44123d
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
  CMD ["bun", "-e", "fetch('http://localhost:' + process.env.PORT + '/healthz').then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
CMD ["sh", "-c", "bunx --bun prisma db migrate --no-advance-ref && exec bun --disallow-code-generation-from-strings=strict ./build/index.js"]
