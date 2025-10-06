FROM --platform=linux/amd64 mcr.microsoft.com/playwright:v1.43.0-jammy AS deps
WORKDIR /optionswatch
COPY ./.nest .
RUN yarn install --frozen-lockfile
RUN ln -s ./apps/scheduler/node_modules ./node_modules &&\
    npx playwright install chromium
CMD node ./main

