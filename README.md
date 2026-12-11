# Best Buy Store – Cloud-Native Final Project

Algonquin College | Cloud-Native Application Development

---

## Architecture

```mermaid
graph TD
  Browser --> Frontend
  Frontend -->|/api/orders| Orders
  Frontend -->|/api/employees| Employees
  Frontend -->|/api/analytics| Analytics
  Orders --> PostgreSQL
  Orders --> RabbitMQ
  Employees --> PostgreSQL
  Analytics --> PostgreSQL
```

---

## Folder Structure

```
final/
├── backend/
│   ├── orders/       FastAPI – create & read orders, publishes to RabbitMQ
│   ├── employees/    FastAPI – view & update order status
│   └── analytics/    FastAPI + Pandas – best-selling products & revenue
├── frontend/         React + Vite – customer and employee UI
├── Deployment Files/ Kubernetes manifests (AKS-ready)
├── .github/workflows/ One CI/CD workflow per service
└── docker-compose.yml
```

---

## Run Locally (Docker – one command)

```bash
docker-compose up --build
```

| URL                        | What                      |
| -------------------------- | ------------------------- |
| http://localhost:3000      | React app                 |
| http://localhost:8001/docs | Orders API                |
| http://localhost:8002/docs | Employees API             |
| http://localhost:8003/docs | Analytics API             |
| http://localhost:15672     | RabbitMQ UI (guest/guest) |

Stop: `docker-compose down`  
Fresh start (deletes DB): `docker-compose down -v`

---

## API Summary

**Orders** (port 8001)

- `POST /orders` – place an order
- `GET  /orders?email=` – get orders by email
- `PATCH /orders/{id}/status` – update status

**Employees** (port 8002)

- `GET  /employee/orders?status=pending` – list orders
- `PATCH /employee/orders/{id}/status` – accept or fulfil

**Analytics** (port 8003)

- `GET /analytics/summary` – totals
- `GET /analytics/products` – best-sellers

---

## Kubernetes (AKS)

```bash
kubectl apply -f "Deployment Files/namespace.yaml"
kubectl apply -f "Deployment Files/"
kubectl get all -n bestbuy
```

Replace `YOURDOCKERHUB` in each `Deployment Files/*.yaml` with your Docker Hub username first.

---

## GitHub Actions

Secrets to add in GitHub → Settings → Secrets:

- `DOCKERHUB_USERNAME`
- `DOCKERHUB_TOKEN`

Each workflow triggers only when its own folder changes.

---

## Azure Migration (no cost – design only)

| Local                | Azure replacement                           |
| -------------------- | ------------------------------------------- |
| PostgreSQL container | Azure Database for PostgreSQL               |
| RabbitMQ             | Azure Service Bus (same AMQP protocol)      |
| Docker Compose       | AKS (use the `Deployment Files/` manifests) |
| Pandas analytics     | Azure Data Explorer or Synapse              |

Only `mq.py` needs editing to swap RabbitMQ for Service Bus.  
Only `DATABASE_URL` needs updating to swap databases.

---

## AI Usage Disclosure

GitHub Copilot and Claude assisted with boilerplate generation.
Architecture, data models, and service design were done by the student.
