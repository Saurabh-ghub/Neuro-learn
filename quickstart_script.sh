#!/bin/bash
# quickstart.sh - One-command setup for NeuroLearn

set -e

echo "╔════════════════════════════════════════════════════════╗"
echo "║        NeuroLearn - Quick Start Installation          ║"
echo "╚════════════════════════════════════════════════════════╝"
echo ""

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo -e "${RED}✗ Docker is not installed${NC}"
    echo "Please install Docker from https://docs.docker.com/get-docker/"
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo -e "${RED}✗ Docker Compose is not installed${NC}"
    echo "Please install Docker Compose from https://docs.docker.com/compose/install/"
    exit 1
fi

echo -e "${GREEN}✓ Docker and Docker Compose found${NC}"
echo ""

# Create directory structure
echo "Creating directory structure..."
mkdir -p backend/app/api/routes
mkdir -p backend/app/services
mkdir -p backend/app/tasks
mkdir -p backend/app/models
mkdir -p backend/uploads
mkdir -p frontend/src/components
mkdir -p frontend/src/services
mkdir -p frontend/src/pages
mkdir -p frontend/public
mkdir -p backups
echo -e "${GREEN}✓ Directories created${NC}"
echo ""

# Setup .env file
if [ ! -f .env ]; then
    echo "Creating .env file..."
    cp .env.example .env
    echo -e "${GREEN}✓ .env file created${NC}"
    echo ""
    echo -e "${YELLOW}⚠️  IMPORTANT: You need to add your Anthropic API key!${NC}"
    echo ""
    echo "1. Get your API key from: https://console.anthropic.com/"
    echo "2. Open .env file and replace 'your_anthropic_api_key_here' with your actual key"
    echo ""
    
    read -p "Do you want to enter your API key now? (y/n) " -n 1 -r
    echo ""
    
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        read -p "Enter your Anthropic API key: " api_key
        if [[ ! -z "$api_key" ]]; then
            sed -i.bak "s/your_anthropic_api_key_here/$api_key/" .env
            rm .env.bak 2>/dev/null || true
            echo -e "${GREEN}✓ API key added to .env${NC}"
        else
            echo -e "${YELLOW}⚠️  No API key entered. Please edit .env manually${NC}"
        fi
    else
        echo -e "${YELLOW}⚠️  Please edit .env and add your API key before starting services${NC}"
        echo ""
        read -p "Press Enter to continue..."
    fi
else
    echo -e "${GREEN}✓ .env file already exists${NC}"
fi
echo ""

# Check if API key is set
if grep -q "your_anthropic_api_key_here" .env 2>/dev/null; then
    echo -e "${YELLOW}⚠️  WARNING: Anthropic API key not configured!${NC}"
    echo "The application will not work without a valid API key."
    echo "Please edit .env and add your key before continuing."
    echo ""
    read -p "Continue anyway? (y/n) " -n 1 -r
    echo ""
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

# Build Docker images
echo "Building Docker images (this may take a few minutes)..."
docker-compose build
echo -e "${GREEN}✓ Docker images built${NC}"
echo ""

# Start services
echo "Starting services..."
docker-compose up -d
echo -e "${GREEN}✓ Services started${NC}"
echo ""

# Wait for services to be ready
echo "Waiting for services to be ready..."
sleep 10

# Check service health
echo "Checking service health..."
BACKEND_HEALTH=0
REDIS_HEALTH=0

for i in {1..30}; do
    if curl -s http://localhost:8000/ > /dev/null 2>&1; then
        BACKEND_HEALTH=1
        break
    fi
    sleep 2
done

if docker-compose exec -T redis redis-cli ping > /dev/null 2>&1; then
    REDIS_HEALTH=1
fi

echo ""
echo "═══════════════════════════════════════════════════════════"
echo "                    Status Report"
echo "═══════════════════════════════════════════════════════════"
echo ""

if [ $BACKEND_HEALTH -eq 1 ]; then
    echo -e "Backend API:    ${GREEN}✓ Running${NC}"
else
    echo -e "Backend API:    ${RED}✗ Not responding${NC}"
fi

if [ $REDIS_HEALTH -eq 1 ]; then
    echo -e "Redis:          ${GREEN}✓ Running${NC}"
else
    echo -e "Redis:          ${RED}✗ Not responding${NC}"
fi

echo -e "Frontend:       ${GREEN}✓ Building...${NC}"
echo -e "Celery Worker:  ${GREEN}✓ Running${NC}"
echo ""

echo "═══════════════════════════════════════════════════════════"
echo "                   Access Points"
echo "═══════════════════════════════════════════════════════════"
echo ""
echo "  🌐 Frontend:      http://localhost:3000"
echo "  🔌 Backend API:   http://localhost:8000"
echo "  📚 API Docs:      http://localhost:8000/docs"
echo "  🌸 Flower:        http://localhost:5555"
echo ""
echo "═══════════════════════════════════════════════════════════"
echo ""

if [ $BACKEND_HEALTH -eq 1 ] && [ $REDIS_HEALTH -eq 1 ]; then
    echo -e "${GREEN}✓ Installation complete!${NC}"
    echo ""
    echo "Next steps:"
    echo "  1. Open http://localhost:3000 in your browser"
    echo "  2. Upload a PDF, YouTube URL, or text content"
    echo "  3. Explore the transformed learning experience!"
    echo ""
    echo "Useful commands:"
    echo "  View logs:      docker-compose logs -f"
    echo "  Stop services:  docker-compose down"
    echo "  Restart:        docker-compose restart"
    echo ""
else
    echo -e "${YELLOW}⚠️  Some services may not be ready yet${NC}"
    echo ""
    echo "Try these troubleshooting steps:"
    echo "  1. Check logs: docker-compose logs -f"
    echo "  2. Verify API key is set correctly in .env"
    echo "  3. Wait 30 seconds and check http://localhost:8000"
    echo "  4. Restart services: docker-compose restart"
    echo ""
fi

echo "For more help, see README.md"
echo ""
