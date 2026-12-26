
# ==================================
# Stage 1: Install Dependencies
# ==================================
FROM node:22-alpine AS deps

WORKDIR /app

COPY package*.json ./

RUN npm ci --omit=dev


# ==================================
# Stage 2: Production Runtime
# ==================================
FROM node:22-alpine AS runner

ENV NODE_ENV=production

WORKDIR /app

# Copy production dependencies
COPY --from=deps /app/node_modules ./node_modules

# Copy package files
COPY package*.json ./

# Copy application source code
COPY --chown=node:node . .

# Run application as non-root user
USER node

EXPOSE 5000

CMD ["npm", "start"]
