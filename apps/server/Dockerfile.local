FROM --platform=linux/amd64 node:20.13-alpine AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /optionswatch
COPY ./.nest .
RUN yarn install --frozen-lockfile --production

FROM --platform=linux/amd64 node:20.13-alpine
WORKDIR /optionswatch
COPY --from=deps /optionswatch/node_modules ./node_modules
COPY --from=deps /optionswatch/main.js ./main.js
CMD node main.js
