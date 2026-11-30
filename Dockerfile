# syntax=docker/dockerfile:1
# Pinned Microsoft Playwright image (includes Node.js, Chromium, and system fonts)
FROM mcr.microsoft.com/playwright:v1.52.0-noble@sha256:a021500a801bab0611049217ffad6b9697d827205c15babb86a53bc1a61c02d5

# Install npm dependencies in /app so bind-mounting the repo at /app/workspace
# never shadows node_modules, while Node ESM still resolves packages via parent lookup.
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund \
    && chown -R pwuser:pwuser /app

ENV PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 \
    PATH="/app/node_modules/.bin:${PATH}"

WORKDIR /app/workspace
USER pwuser

CMD ["npm", "run", "build"]
