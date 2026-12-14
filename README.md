# Fragments Microservice

![CI](https://github.com/rektive/fragments/actions/workflows/ci.yml/badge.svg)
![Node.js](https://img.shields.io/badge/Node.js-LTS-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-000000?logo=express&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)
![AWS](https://img.shields.io/badge/AWS-ECS%20%7C%20S3%20%7C%20DynamoDB%20%7C%20Cognito-232F3E?logo=amazon-aws&logoColor=white)

A cloud-native REST API microservice built with **Node.js** and **Express** for creating, storing, retrieving, updating, deleting, and converting text, structured data, and image fragments. Containerized with **Docker**, automated with **GitHub Actions** CI/CD, and deployed on **AWS ECS Fargate** behind an Application Load Balancer (`us-east-2`).

---

## Architecture & Tech Stack

- **Runtime & Framework:** Node.js, Express.js, Pino (structured logging)
- **Authentication:** Amazon Cognito (JWT Bearer tokens) & HTTP Basic Auth (local/CI testing)
- **Storage & Persistence:**
  - **Amazon S3:** Binary fragment object storage
  - **Amazon DynamoDB:** Fragment metadata persistence (`ownerId`, `id`, `created`, `updated`, `type`, `size`)
  - **In-Memory Store:** Lightweight fallback backend for local unit testing
- **Media & Format Processing:** `sharp` (image transcoding), `markdown-it` (Markdown rendering), `js-yaml` (YAML serialization)
- **Containerization & Cloud:** Docker, Docker Compose, Amazon ECR, AWS ECS Fargate, Application Load Balancer (ALB), CloudWatch Logs
- **CI/CD & Testing:** GitHub Actions, ESLint, Hadolint, Jest (unit tests & coverage), Hurl (end-to-end integration tests)

---

## Supported Content-Types & Conversions

| Source `Content-Type` | Supported Target Formats (`Accept` Header or `.ext`) |
| :--- | :--- |
| `text/plain` | `text/plain` (`.txt`) |
| `text/markdown` | `text/markdown` (`.md`), `text/html` (`.html`), `text/plain` (`.txt`) |
| `text/html` | `text/html` (`.html`), `text/plain` (`.txt`) |
| `text/csv` | `text/csv` (`.csv`), `text/plain` (`.txt`), `application/json` (`.json`) |
| `application/json` | `application/json` (`.json`), `application/yaml` (`.yaml`, `.yml`), `text/plain` (`.txt`) |
| `application/yaml` | `application/yaml` (`.yaml`), `text/plain` (`.txt`) |
| `image/png` | `image/png` (`.png`), `image/jpeg` (`.jpg`), `image/webp` (`.webp`), `image/gif` (`.gif`), `image/avif` (`.avif`) |
| `image/jpeg` | `image/jpeg` (`.jpg`), `image/png` (`.png`), `image/webp` (`.webp`), `image/gif` (`.gif`), `image/avif` (`.avif`) |
| `image/webp` | `image/webp` (`.webp`), `image/png` (`.png`), `image/jpeg` (`.jpg`), `image/gif` (`.gif`), `image/avif` (`.avif`) |
| `image/gif` | `image/gif` (`.gif`), `image/png` (`.png`), `image/jpeg` (`.jpg`), `image/webp` (`.webp`), `image/avif` (`.avif`) |
| `image/avif` | `image/avif` (`.avif`), `image/png` (`.png`), `image/jpeg` (`.jpg`), `image/webp` (`.webp`), `image/gif` (`.gif`) |

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Health check returning service status, author, GitHub URL, and version |
| `POST` | `/v1/fragments` | Create a new text, data, or binary image fragment |
| `GET` | `/v1/fragments` | List all fragment IDs owned by the authenticated user |
| `GET` | `/v1/fragments?expand=1` | List full metadata objects for all fragments owned by the user |
| `GET` | `/v1/fragments/:id` | Retrieve fragment data by ID (supports `Accept` header format conversion) |
| `GET` | `/v1/fragments/:id.:ext` | Retrieve and convert fragment data using a file extension (e.g., `.html`, `.webp`) |
| `GET` | `/v1/fragments/:id/info` | Retrieve metadata for a specific fragment |
| `PUT` | `/v1/fragments/:id` | Update an existing fragment's data (requires matching `Content-Type`) |
| `DELETE` | `/v1/fragments/:id` | Delete a fragment's metadata and stored binary object |

---

## Prerequisites

- [Node.js](https://nodejs.org/) (LTS) & `npm`
- [Git](https://git-scm.com/)
- [Docker](https://www.docker.com/) & Docker Compose (for containerized runs and integration tests)
- `curl` and `jq` (for CLI testing)
- An **AWS Cognito User Pool** with a configured Hosted UI and App Client (plus S3 bucket & DynamoDB table for AWS mode)

---

## Environment Configuration

Create a `.env` file in the root directory of the project:

```env
PORT=8080
NODE_ENV=development
LOG_LEVEL=debug

# AWS Cognito Configuration
AWS_COGNITO_POOL_ID=us-east-2_XXXXXXXXX
AWS_COGNITO_CLIENT_ID=your_cognito_client_id_here

# Optional: AWS S3 & DynamoDB Configuration 
# AWS_REGION=us-east-2
# AWS_S3_BUCKET_NAME=your-s3-bucket-name
# AWS_DYNAMODB_TABLE_NAME=fragments
