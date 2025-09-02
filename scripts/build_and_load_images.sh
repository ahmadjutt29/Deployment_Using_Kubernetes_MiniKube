#!/usr/bin/env bash
set -euo pipefail
# Build frontend and backend images and load into minikube so Kubernetes can use them.
# Requires: docker, minikube

IMAGE_FRONTEND="k8s-frontend:latest"
IMAGE_BACKEND="k8s-backend:latest"
IMAGE_MYSQL="mysql:8.1"

echo "Building frontend image..."
docker build -f docker/Dockerfile.frontend -t ${IMAGE_FRONTEND} .

echo "Building backend image..."
docker build -f docker/Dockerfile.backend -t ${IMAGE_BACKEND} .

echo "Ensuring mysql image is present..."
docker pull ${IMAGE_MYSQL}
# Optionally tag mysql to a custom name so minikube has it locally (not required)
docker tag ${IMAGE_MYSQL} ${IMAGE_MYSQL}

echo "Loading images into Minikube..."
minikube image load ${IMAGE_FRONTEND}
minikube image load ${IMAGE_BACKEND}
minikube image load ${IMAGE_MYSQL} || true

echo "Done. Images loaded to minikube."
