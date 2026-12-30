# syntax=docker/dockerfile:1
# Pinned Microsoft Playwright image (includes Node.js, Chromium, and system fonts)
FROM mcr.microsoft.com/playwright:v1.66.1-noble@sha256:6e51ecafc37cbc4a35e851b5610767561f89e7f0de7d2e91032b74a24f854199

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
