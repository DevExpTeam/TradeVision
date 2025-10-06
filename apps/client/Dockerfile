FROM --platform=linux/amd64 node:20.13-alpine AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /optionswatch
COPY ./.deploy/package.json ./.deploy/yarn.lock ./
RUN yarn install --frozen-lockfile --production --network-timeout 1000000000

FROM --platform=linux/amd64 node:20.13-alpine
WORKDIR /optionswatch
COPY ./public ./public
COPY ./.next ./.next
COPY --from=deps /optionswatch/node_modules ./node_modules
COPY --from=deps /optionswatch/package.json ./package.json

CMD ["yarn", "prod:client"]