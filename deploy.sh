#!/bin/bash
# deploy.sh - Production Deployment Script

echo "?? Starting Cross-Lingual IR System Deployment..."

# Check if docker is installed
if ! command -v docker &> /dev/null; then
    echo "? Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if docker-compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "? Docker Compose is not installed. Please install Docker Compose."
    exit 1
fi

echo "? Docker and Docker Compose are installed"

# Build and start containers
echo "?? Building Docker images..."
docker-compose build

echo "?? Starting services..."
docker-compose up -d

echo "? Waiting for services to start..."
sleep 10

# Check service status
echo "?? Checking service status..."
docker-compose ps

# Check backend health
echo "?? Checking backend health..."
curl -f http://localhost:5000/health || echo "? Backend health check failed"

# Check frontend
echo "?? Checking frontend..."
curl -f http://localhost:80 || echo "? Frontend check failed"

echo "? Deployment completed!"
echo "?? Backend API: http://localhost:5000"
echo "?? Frontend: http://localhost:80"
echo "?? Health Check: http://localhost:5000/health"
