# Match the Playwright package version exactly; the image includes Chromium.
FROM mcr.microsoft.com/playwright:v1.66.0-noble
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund
COPY core.cjs providers.cjs evidence.cjs vision.cjs server.cjs store.cjs production.cjs stage24-check.cjs ./
ENV NODE_ENV=production
ENV PORT=8080
USER pwuser
EXPOSE 8080
CMD ["node", "server.cjs"]
