# The portable build. Vercel doesn't use this file; CI builds it on every push so the
# app can always leave Vercel. Runs anywhere that runs a container (Cloud Run, Fly, a VM).
#
#   docker build -t app-template .
#   docker run --env-file .env.local -e DATABASE_URL=... -p 3000:3000 app-template
#
# Migrations are not run here. Run `npm run db:migrate` against the target database as a
# separate release step (see README → Deploying a container).

FROM node:24-slim AS deps
WORKDIR /app
ENV HUSKY=0
COPY package.json package-lock.json ./
RUN npm ci

FROM node:24-slim AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
# Placeholder so Better Auth can initialise while Next collects page data. Never used at
# runtime: this stage is discarded and the real secret comes from the environment.
ENV BETTER_AUTH_SECRET=build-time-placeholder-not-a-secret
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:24-slim AS run
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
COPY --from=build /app/public ./public
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
USER node
EXPOSE 3000
CMD ["node", "server.js"]
