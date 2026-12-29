FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

ENV DATABASE_URL="postgresql://postly:postly@localhost:5432/postlydb"
RUN npx prisma generate
RUN npm prune --omit=dev

ENV NODE_ENV=production
ENV PORT=8080
ENV ENABLE_CLUSTER=false

EXPOSE 8080

CMD ["node", "app.js"]
