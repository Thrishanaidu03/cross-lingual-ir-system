#!/bin/bash
# build.sh - Build Production Images

echo "?? Building production Docker images..."

# Build backend
cd backend
docker build -t clir-backend:latest .
cd ..

# Build frontend
cd frontend
docker build -t clir-frontend:latest .
cd ..

echo "? Build completed!"
echo "Images created:"
echo "  - clir-backend:latest"
echo "  - clir-frontend:latest"
echo ""
echo "To run: docker-compose up -d"
