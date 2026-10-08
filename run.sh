#!/usr/bin/env bash
set -e

echo "=========================================="
echo "  Digital Twin Platform Launcher (Docker) "
echo "=========================================="

if command -v docker >/dev/null 2>&1; then
    echo "Starting all services with Docker Compose..."
    docker compose up --build
else
    echo "Docker not found. Falling back to local launcher..."
    npm run start:all
fi
