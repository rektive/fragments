FROM node:26.9.0-bookworm-slim AS dependencies

ENV NODE_ENV=production

WORKDIR /app

COPY package*.json ./

RUN npm ci --omit=dev

FROM node:26.9.0-bookworm-slim AS deploy

LABEL maintainer="Nikita Zhuravlov <rektive@users.noreply.github.com>"
LABEL description="Fragments node.js microservice"

ENV PORT=8080
ENV NPM_CONFIG_LOGLEVEL=warn
ENV NPM_CONFIG_COLOR=false
ENV NODE_ENV=production

WORKDIR /app

COPY --from=dependencies /app/node_modules ./node_modules
COPY package*.json ./
COPY ./src ./src
COPY ./tests/.htpasswd ./tests/.htpasswd

USER node

EXPOSE 8080

CMD ["node", "src/index.js"]