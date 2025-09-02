# Minikube Kubernetes Example: Frontend + Backend + MySQL (seeded)

This archive deploys a simple three-tier application to **Minikube**:
- **Frontend** — static HTML/CSS/vanilla JS served by Nginx. Shows a list of names.
- **Backend** — Node.js (Express) on port `3000`, reads `names` table from MySQL and serves `GET /api/names`.
- **Database** — `mysql:8.1` official image, initialized with a SQL script to seed 5 names.

## Quick overview (exact commands)

1. Start minikube (example using Docker driver):
```bash
minikube start --driver=docker
```

2. Build images and load into Minikube (this script builds frontend & backend, and pulls+tags mysql:8.1):
```bash
chmod +x scripts/build_and_load_images.sh
scripts/build_and_load_images.sh
```

3. Deploy manifests:
```bash
chmod +x scripts/deploy_to_minikube.sh
scripts/deploy_to_minikube.sh
```

4. Get frontend URL (Minikube NodePort):
```bash
minikube service frontend-service --url
# or use:
kubectl get svc frontend-service -n default
```

5. Open the returned URL in a browser. The page will display names fetched from backend via nginx proxy.

## File structure (included)
```
project-root/
  README.md
  docker-compose.yml (optional)
  docker/
    Dockerfile.frontend
    Dockerfile.backend
    nginx.conf
  app/
    frontend/
      index.html
      styles.css
      main.js
    backend/
      index.js
      package.json
      seed.sql
  k8s/
    secret.yaml
    configmap-frontend.yaml
    mysql-pv.yaml
    mysql-pvc.yaml
    mysql-deployment.yaml
    mysql-service.yaml
    backend-deployment.yaml
    backend-service.yaml
    frontend-deployment.yaml
    frontend-service.yaml
  scripts/
    build_and_load_images.sh
    deploy_to_minikube.sh
```

## Notes & assumptions
- Node.js 18 (alpine) image is used for backend.
- MySQL 8.1 official image is used. The init SQL is mounted via a ConfigMap into `/docker-entrypoint-initdb.d/init.sql`.
- PersistentVolume uses `hostPath` at `/mnt/data/mysql` (suitable for Minikube). PVC requests **5Gi**.
- Frontend is exposed via `NodePort` for simple access from the host machine.
- Secrets in `k8s/secret.yaml` are base64 placeholders — README explains how to replace them securely.

## Troubleshooting
- If pods crash, check logs:
```bash
kubectl get pods
kubectl logs <podname>
```
- If MySQL failed to initialize, inspect events and describe pod:
```bash
kubectl describe pod <mysql-pod>
kubectl logs <mysql-pod> -c mysql
```
- If backend cannot connect to DB, verify secret values and that `mysql-service` resolves:
```bash
kubectl exec -it <backend-pod> -- /bin/sh -c "ping -c 1 mysql-service || true"
kubectl exec -it <backend-pod> -- /bin/sh -c "env | grep DB"
```

## How to replace secret values securely
Replace the example secret with your own base64-encoded values:
```bash
# recommended: create from literal (kubectl will base64-encode for you)
kubectl create secret generic mysql-secret \
  --from-literal=MYSQL_ROOT_PASSWORD='YourStrongPassword' \
  --from-literal=MYSQL_DATABASE='namesdb' \
  --dry-run=client -o yaml | kubectl apply -f -
```

## Validate backend via curl (from host)
Forward backend port temporarily:
```bash
kubectl port-forward deploy/backend-deployment 3000:3000
curl http://localhost:3000/api/names
```

---

Read the k8s manifest comments for more details.
