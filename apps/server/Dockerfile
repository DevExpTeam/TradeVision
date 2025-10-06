FROM --platform=linux/amd64 node:20.13-alpine AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /optionswatch
COPY ./apps/server/.nest .
RUN yarn install --frozen-lockfile
RUN yarn add ts-node@10.9.1 tsconfig-paths typescript@~5.4.2 stripe-event-types@^2.2.0

FROM --platform=linux/amd64 node:20.13-alpine
WORKDIR /optionswatch
COPY ./nx.json ./nx.json
COPY ./apps/server/migrations.tsconfig.json tsconfig.json
COPY ./package.json ./package.json

COPY ./apps/server ./apps/server
COPY ./libs/shared ./libs/shared
COPY ./libs/utils ./libs/utils
COPY ./libs/common ./libs/common
COPY ./libs/entities ./libs/entities

COPY --from=deps /optionswatch/node_modules ./node_modules
COPY --from=deps /optionswatch/main.js ./main.js
CMD node -r tsconfig-paths/register -r ts-node/register ./node_modules/typeorm/cli migration:run -d apps/server/src/config/datasource.ts && node main.js
