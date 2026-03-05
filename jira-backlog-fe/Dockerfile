FROM node:20-alpine

# Install pnpm
RUN npm install -g pnpm

WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml ./

# Install dependencies
RUN pnpm install

# Copy source code
COPY . .

# Set environment variables
ENV VITE_API_BASE_URL=http://localhost:8000

EXPOSE 3000

# Start the development server with host mapping for Docker
CMD ["pnpm", "dev", "--host", "0.0.0.0"]

