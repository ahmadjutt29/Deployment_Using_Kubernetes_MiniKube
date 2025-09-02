#!/usr/bin/env bash
set -euo pipefail
echo "Applying Kubernetes manifests in correct order..."

kubectl apply -f k8s/secret.yaml
kubectl apply -f k8s/configmap-frontend.yaml
kubectl apply -f k8s/mysql-init-config.yaml
kubectl apply -f k8s/mysql-pv.yaml
kubectl apply -f k8s/mysql-pvc.yaml

kubectl apply -f k8s/mysql-deployment.yaml
kubectl apply -f k8s/mysql-service.yaml

echo "Waiting for MySQL to be running..."
kubectl rollout status deploy/mysql-deployment --timeout=120s

kubectl apply -f k8s/backend-deployment.yaml
kubectl apply -f k8s/backend-service.yaml

echo "Waiting for backend to be running..."
kubectl rollout status deploy/backend-deployment --timeout=60s

kubectl apply -f k8s/frontend-deployment.yaml
kubectl apply -f k8s/frontend-service.yaml

echo "All resources applied. To get frontend URL run:"
echo "  minikube service frontend-service --url"
