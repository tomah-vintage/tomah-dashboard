# SvelteKit (adapter-node) for the self-hosted server; see ../deploy
FROM oven/bun:1 AS build
WORKDIR /app
COPY package.json bun.lockb ./
RUN bun install --frozen-lockfile
COPY . .
# $env/static/public values are inlined at build time
ARG PUBLIC_BACKEND_URL
ENV PUBLIC_BACKEND_URL=$PUBLIC_BACKEND_URL
RUN bun run build && bun install --frozen-lockfile --production

FROM node:22-alpine
WORKDIR /app
COPY --from=build /app/build build
COPY --from=build /app/node_modules node_modules
COPY package.json .
ENV NODE_ENV=production PORT=3000
EXPOSE 3000
CMD ["node", "build"]
