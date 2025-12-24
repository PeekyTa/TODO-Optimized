FROM node:20-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install --legacy-peer-deps

COPY . .

RUN npm install -g ts-node typescript

RUN npx prisma generate

EXPOSE 4000

CMD ["ts-node", "src/index.ts"]
