FROM mcr.microsoft.com/playwright:v1.48.0-jammy

# 镜像内已预装与 playwright 1.48 匹配的 Chromium，跳过 npm 阶段的重复下载。
ENV NODE_ENV=production \
    PORT=8091 \
    PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 \
    PLAYWRIGHT_BROWSERS_PATH=/ms-playwright

WORKDIR /app

USER root

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY server.js ./
COPY lib ./lib
COPY public ./public

EXPOSE 8091

CMD ["node", "server.js"]
