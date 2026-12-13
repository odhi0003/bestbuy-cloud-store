# Best Buy: Cloud-Native Store

## 1. Project Overview

Best Buy is a cloud-native retail application where customers place electronics orders, employees fulfill orders, and managers view business analytics.

The application uses independent backend services deployed to Azure Kubernetes Service (AKS), with Azure PostgreSQL for data storage and Azure Service Bus for asynchronous messaging.

## 2. Architecture

![Architecture diagram](https://github.com/odhi0003/bestbuy-cloud-store/blob/main/architecture.png)

## 3. Technologies and Design Decisions

| Component | Technology | Reason |
|---|---|---|
| Frontend | React | Interactive customer and employee interface |
| Backend | Python FastAPI | Lightweight, independent services |
| Database | Azure PostgreSQL | Managed relational database |
| Messaging | Azure Service Bus | Asynchronous communication between services |
| Containers | Docker | Portable application deployment |
| Orchestration | Azure Kubernetes Service (AKS) | Container orchestration and management |
| CI/CD | GitHub Actions | Automated builds and deployments |
| Analytics | Python / Pandas | Data analysis and business reporting |

### Design Trade-offs

- **AKS:** Provides container orchestration and scalability, but adds operational complexity and infrastructure costs.
- **Azure Service Bus:** Decouples services through asynchronous messaging, but requires additional configuration and monitoring.
- **Microservices:** Allow independent development and deployment, but introduce service communication and debugging complexity.

## 4. Deployment

The application is deployed to Azure Kubernetes Service in the `bestbuy` namespace.

**Apply Kubernetes manifests:**

```bash
kubectl apply -f "Deployment Files/"
```

**Verify deployment:**

```bash
kubectl get pods -n bestbuy
kubectl get services -n bestbuy
kubectl get deployments -n bestbuy
```

Configuration uses Kubernetes ConfigMaps and Secrets. Database and Service Bus credentials are stored in the `bestbuy-secrets` Kubernetes Secret.

### Azure Infrastructure

| Resource | Configuration |
|---|---|
| Resource Group | `bestbuy` |
| Region | Canada Central |
| AKS Cluster | `bestbuy-aks` |
| AKS Tier | Free |
| Worker Nodes | 2 × Standard_D4ds_v5 |
| PostgreSQL Server | `bestbuy-postgres` |
| PostgreSQL Tier | Burstable, Standard_B2s |
| Service Bus Namespace | `bestbuy-service-bus` |
| Service Bus Tier | Basic |
| Kubernetes Namespace | `bestbuy` |

## 5. Application Components and CI/CD

| Component | Source Code | Docker Hub Image | GitHub Actions |
|---|---|---|---|
| Frontend | `frontend/` | https://hub.docker.com/repository/docker/odhi0003/bestbuy-frontend | https://github.com/odhi0003/bestbuy-cloud-store/actions/runs/48912904346 |
| Employees | `backend/employees/` | https://hub.docker.com/repository/docker/odhi0003/bestbuy-employees/general | https://github.com/odhi0003/bestbuy-cloud-store/actions/runs/48920455048 |
| Analytics | `backend/analytics/` | https://hub.docker.com/repository/docker/odhi0003/bestbuy-analytics/general | https://github.com/odhi0003/bestbuy-cloud-store/actions/runs/48914210918 |
| Orders | `backend/orders/` | https://hub.docker.com/repository/docker/odhi0003/bestbuy-orders/general | https://github.com/odhi0003/bestbuy-cloud-store/actions/runs/48920453673 |


## 6. Business Analytics

**Business question:** What is the total orders and revenue?

The Analytics API provides the following endpoints:

- `/analytics/summary`
- `/analytics/products`

### Verified Results

The endpoints were tested against records stored in Azure PostgreSQL.

| Metric | Result |
|---|---:|
| Total Orders | 3 |
| Total Revenue | $9,676.93 |

## 7. Azure Cost Estimate

**Estimated workload:** 10,000 orders per month.

**Region:** Canada Central  
**Currency:** Canadian dollars (CAD)  
**Billing assumption:** Pay-as-you-go, approximately 730 hours per month.

| Azure Service | Configuration | Estimated Monthly Cost (CAD) |
|---|---|---:|
| AKS worker nodes | 2 × Standard_D4ds_v5 | $532.71 |
| AKS control plane | Free tier | $0.00 |
| Azure PostgreSQL | Burstable Standard_B2s compute | $71.48 |
| Azure Service Bus | Basic; 30,000 operations | Less than $0.01 |
| **Estimated baseline total** | | **$604.19** |

### Official Pricing References

- [Azure Kubernetes Service (AKS) pricing](https://azure.microsoft.com/en-ca/pricing/details/kubernetes-service/)
- [Azure Database for PostgreSQL pricing](https://azure.microsoft.com/en-ca/pricing/details/postgresql/flexible-server/)
- [Azure Service Bus pricing](https://azure.microsoft.com/en-ca/pricing/details/service-bus/)

## 8. Troubleshooting

During deployment, the Employees container initially lacked the `azure-servicebus` Python dependency.

### Resolution

1. Added `azure-servicebus` to the application's requirements.
2. Rebuilt the Docker image.
3. Pushed the updated image to Docker Hub.
4. Redeployed the Employees service to AKS.
5. Confirmed that the SDK was installed in the running container.

## 9. Starter Code and AI Disclosure

GitHub Copilot and Claude assisted with template generation, code explanation, development guidance and debbuging. Dall-E was used to create the architecture diagram from user prompts. I reviewed and tested AI-generated code during implementation.

## 10. Manager Presentation

**YouTube video link:** [https://youtu.be/LyVFL1twKdE]