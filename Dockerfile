# Build phase
FROM node:20.19-alpine AS BUILD_PHASE
WORKDIR /opt/alba-web-client
COPY . .
RUN yarn install --frozen-lockfile
RUN yarn build

# Configuration phase
FROM nginx:1.27-alpine-slim
WORKDIR /usr/share/nginx/html

COPY --from=BUILD_PHASE /opt/alba-web-client/dist/ng-alba/browser .
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
