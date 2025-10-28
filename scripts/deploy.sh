#!/bin/bash
set -e

echo "========================================="
echo "Monitoring Platform Deployment Script"
echo "========================================="

# Check if .env file exists
if [ ! -f .env ]; then
  echo "Error: .env file not found!"
  echo "Please copy .env.example to .env and configure it."
  exit 1
fi

# Load environment variables
export $(grep -v '^#' .env | xargs)

echo ""
echo "Step 1: Building Docker images..."
docker-compose -f docker-compose.prod.yml build

echo ""
echo "Step 2: Starting database services..."
docker-compose -f docker-compose.prod.yml up -d postgres clickhouse

echo "Waiting for databases to be ready..."
sleep 10

echo ""
echo "Step 3: Running database migrations..."
docker-compose -f docker-compose.prod.yml run --rm api npm run migration:run || echo "Migrations already applied or failed"

echo ""
echo "Step 4: Starting all services..."
docker-compose -f docker-compose.prod.yml up -d

echo ""
echo "========================================="
echo "Deployment complete!"
echo "========================================="
echo ""
echo "Services:"
echo "  - Console: http://localhost:3000"
echo "  - Ingest:  http://localhost:4001"
echo "  - API:     http://localhost:4002"
echo ""
echo "To view logs: docker-compose -f docker-compose.prod.yml logs -f"
echo "To stop:      docker-compose -f docker-compose.prod.yml down"
echo ""

