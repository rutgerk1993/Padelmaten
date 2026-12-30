# De robot van PadelMaten als dienst bij Google
FROM node:22-slim
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev --ignore-scripts --no-audit --no-fund
COPY notify.cjs planning25.cjs leden.cjs reservekopie.cjs server.cjs ./
ENV NODE_ENV=production
USER node
CMD ["node","server.cjs"]
