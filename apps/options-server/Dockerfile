FROM node:20.13-alpine AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /tradevision
COPY ./apps/options-server/.nest .
RUN yarn install --frozen-lockfile
RUN yarn add ts-node@10.9.1 tsconfig-paths typescript@~5.4.2 stripe-event-types@^2.2.0

FROM node:20.13-alpine
WORKDIR /tradevision
COPY ./nx.json ./nx.json
COPY ./apps/options-server/migrations.tsconfig.json tsconfig.json
COPY ./package.json ./package.json

COPY ./apps/options-server ./apps/options-server
COPY ./libs/shared ./libs/shared
COPY ./libs/utils ./libs/utils
COPY ./libs/common ./libs/common
COPY ./libs/entities ./libs/entities

COPY --from=deps /tradevision/node_modules ./node_modules
COPY --from=deps /tradevision/main.js ./main.js
CMD ["node", "main.js"]