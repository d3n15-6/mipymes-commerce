FROM node:22-bookworm-slim AS build

ENV COREPACK_HOME=/corepack
ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH

RUN corepack enable && corepack prepare pnpm@10.4.1 --activate

WORKDIR /app
COPY package.json pnpm-lock.yaml ./
COPY patches ./patches
RUN pnpm install --frozen-lockfile

COPY . .
ARG MANUS_PROJECT_ID
ARG MANUS_OAUTH_PORTAL_URL
ENV MANUS_PROJECT_ID=$MANUS_PROJECT_ID
ENV MANUS_OAUTH_PORTAL_URL=$MANUS_OAUTH_PORTAL_URL
RUN test -n "$MANUS_PROJECT_ID" && test -n "$MANUS_OAUTH_PORTAL_URL"
RUN pnpm build

FROM node:22-bookworm-slim AS runtime

ENV COREPACK_HOME=/corepack
ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH
ENV NODE_ENV=production

RUN corepack enable && corepack prepare pnpm@10.4.1 --activate

WORKDIR /app
COPY package.json pnpm-lock.yaml ./
COPY patches ./patches
RUN pnpm install --frozen-lockfile
COPY --from=build /app/dist ./dist

EXPOSE 3000
CMD ["pnpm", "start"]
