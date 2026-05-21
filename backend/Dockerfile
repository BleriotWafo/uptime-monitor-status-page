FROM node:20-bookworm-slim

WORKDIR /app

RUN apt-get update && apt-get install -y \
    python3 \
    make \
    g++ \
    ca-certificates \
    sqlite3 \
    libsqlite3-dev \
    && rm -rf /var/lib/apt/lists/*

COPY package*.json ./

ENV npm_config_build_from_source=true

RUN npm ci --build-from-source=sqlite3

COPY . .

EXPOSE 5000

CMD ["npm", "start"]