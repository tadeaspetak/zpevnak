# The client is built in one stage; the server needs no build (Node runs the TypeScript).
FROM node:24-slim AS build
WORKDIR /app
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile --non-interactive
COPY . .
RUN yarn build

FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile --non-interactive --production && yarn cache clean
COPY src ./src
COPY migrations ./migrations
COPY seeds ./seeds
COPY --from=build /app/dist ./dist
USER node
# One process: the server migrates before it listens (main.ts, D164).
CMD ["node", "src/server/main.ts"]
