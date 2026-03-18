# ─── Base Image ───────────────────────────────────────────────────────────────
ARG NODE_VERSION=22.14.0
FROM node:${NODE_VERSION}-alpine

# Use production environment
ENV NODE_ENV=production

# Set working directory
WORKDIR /usr/src/app

# ─── Dependencies ─────────────────────────────────────────────────────────────
# 1. Enable Corepack
RUN corepack enable

# 2. Copy only dependency files first to leverage Docker cache
COPY package.json yarn.lock ./

# 3. Install dependencies
# Using --immutable ensures the lockfile isn't changed during build
# Using --production=false if you need devDependencies for a build step (like React/Vite)
RUN yarn install --immutable

# ─── Source Code ──────────────────────────────────────────────────────────────
# 4. Now copy the rest of the source code
COPY . .

# 5. Fix permissions for the 'node' user
RUN chown -R node:node /usr/src/app

# Run as non-privileged user
USER node

# Expose your specific port
EXPOSE 3008

# Run the application
CMD ["yarn", "start"]
