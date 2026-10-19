# Base image matching local Node.js environment
FROM node:26.9.0

# Image metadata
LABEL maintainer="Nikita Zhuravlov <rektive@users.noreply.github.com>"
LABEL description="Fragments node.js microservice"

# Environment variables
ENV PORT=8080
ENV NPM_CONFIG_LOGLEVEL=warn
ENV NPM_CONFIG_COLOR=false

# Set application working directory
WORKDIR /app

# Copy package manifests first for optimal layer caching
COPY package*.json ./

# Install production and development dependencies
RUN npm install

# Copy application source code
COPY ./src ./src

# Copy htpasswd credentials for Basic Auth testing
COPY ./tests/.htpasswd ./tests/.htpasswd

# Expose service port inside container
EXPOSE 8080

# Default execution command
CMD ["npm", "start"]