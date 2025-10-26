# Backend Structure Document

## 1. Backend Architecture

Our backend is built on a modern, full-stack JavaScript/TypeScript framework. Here’s how it’s structured and why:

- **Next.js App Router & API Routes**
  - Server components for pre-rendering pages with data (fast initial loads).
  - API routes act as serverless functions where all our business logic lives (LLM calls, data fetching, processing).
- **TypeScript Everywhere**
  - Ensures type safety in frontend components, API routes, and database queries.
  - Reduces runtime errors when dealing with unpredictable AI and external API responses.
- **Service-Layer Pattern**
  - API routes delegate work to simple service modules in `/lib` (e.g., LLM client, data fetchers).
  - Clear separation of concerns: routing vs. business logic vs. data access.
- **Drizzle ORM with PostgreSQL**
  - Type-safe, previewable database schemas.
  - Easy migrations and query building in TypeScript.
- **Containerized with Docker & Docker Compose**
  - Consistent environments for local development and production.
  - Easily add new services (e.g., Python microservices for specialized AI tasks).

This architecture supports:
- **Scalability:** Serverless API routes and containerized microservices can be scaled independently.
- **Maintainability:** Clear folder structure (`/app`, `/api`, `/lib`, `/db`, `/components`) and TypeScript contracts keep code organized.
- **Performance:** Server rendering offloads work to the server, while edge CDNs (via hosting) cache static assets and pages.

## 2. Database Management

- **Database Technology**
  - Relational SQL database: **PostgreSQL**.
- **Why PostgreSQL?**
  - Robust JSONB support for storing AI outputs and third-party data.
  - Mature indexing and transaction support for complex queries.
- **ORM**
  - **Drizzle ORM** provides type inference for schema definitions and queries.
- **Data Handling Practices**
  - **Environment Variables** for database connection strings.
  - **Migrations** tracked in code for schema changes.
  - **Connection Pooling** via Next.js runtime (or Docker service) to efficiently manage DB connections.
  - **JSONB Columns** to store variable LLM responses or market data points.

## 3. Database Schema

### Human-Readable Overview

- **Users**: Stores account info, credentials, timestamps.
- **Projects**: Each belongs to a user; groups ideas and data.
- **LLMRequests**: Logs prompts and AI responses.
- **Ideas**: AI-generated idea entries linked to a project and LLM request.
- **MarketDataPoints**: Raw or aggregated data from Google Trends and other sources.
- **IndustryReports**: User-uploaded or fetched reports with summaries.

### PostgreSQL Schema (SQL)

```sql
-- Users table
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  hashed_password TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Projects table
CREATE TABLE projects (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- LLM requests and responses
CREATE TABLE llm_requests (
  id SERIAL PRIMARY KEY,
  project_id INTEGER REFERENCES projects(id) ON DELETE SET NULL,
  prompt TEXT NOT NULL,
  response JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- AI-generated ideas
CREATE TABLE ideas (
  id SERIAL PRIMARY KEY,
  project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
  llm_request_id INTEGER REFERENCES llm_requests(id) ON DELETE SET NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Market data points
CREATE TABLE market_data_points (
  id SERIAL PRIMARY KEY,
  project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
  source TEXT NOT NULL,
  data JSONB NOT NULL,
  fetched_at TIMESTAMPTZ NOT NULL
);

-- Industry reports
CREATE TABLE industry_reports (
  id SERIAL PRIMARY KEY,
  project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
  report_url TEXT,
  summary TEXT,
  uploaded_at TIMESTAMPTZ DEFAULT NOW()
);
```

## 4. API Design and Endpoints

We follow a **RESTful** design using Next.js API routes under `/app/api/`. Key endpoints:

- **/api/auth/**
  - Sign-up, sign-in, token refresh (handled by Better Auth).
- **/api/projects/**
  - GET: List user projects.
  - POST: Create a new project.
- **/api/ideate/**
  - POST: Accepts a query, calls the LLM, returns generated ideas.
  - Internally stores prompt, response in `llm_requests`, and ideas in `ideas` table.
- **/api/trends/**
  - GET: Fetches Google Trends data for a given query.
  - Caches recent results to reduce external API calls.
- **/api/market-data/**
  - POST: Store custom market data points.
- **/api/reports/**
  - POST: Upload or fetch an industry report, process it via LLM, store summary.

Each route:
- Validates user session.
- Calls service functions in `/lib` (e.g., `openai.ts`, `trends.ts`).
- Handles errors and returns JSON responses with clear status codes.

## 5. Hosting Solutions

We recommend a cloud provider that supports Next.js serverless functions and container deployments:

- **Vercel** (ideal for Next.js App Router)
  - Built-in CDN for static assets and ISR (Incremental Static Regeneration).
  - Automatic scaling of serverless functions.
  - Simple environment variable management.
- **Docker on AWS / GCP / Azure**
  - Docker Compose for multi-service stacks (app + PostgreSQL + optional Python service).
  - Use AWS Fargate/ECS, Google Cloud Run, or Azure Container Instances.
  - Managed PostgreSQL (RDS, Cloud SQL) for reliability and automated backups.

Benefits:
- **Reliability:** Managed services with SLAs.
- **Scalability:** Automatic scaling of API routes or containers.
- **Cost-Effectiveness:** Pay-as-you-go serverless or containerized billing.

## 6. Infrastructure Components

- **Load Balancer / Edge Gateway**
  - Vercel’s edge network or cloud provider’s load balancer to route traffic.
- **Caching**
  - In-memory caching with **Vercel Edge Cache** or **Redis**.
  - Cache third-party API results (e.g., Google Trends) to reduce latency and costs.
- **Job Queue / Background Processing**
  - **Inngest** or **Vercel KV** for handling long-running LLM or scraping tasks.
  - Frontend polls or subscribes via WebSockets for progress updates.
- **Content Delivery Network (CDN)**
  - Global CDN for static assets (JavaScript, CSS, images) to improve load times.
- **Logging & Tracing**
  - Centralized logs (e.g., Vercel Analytics, AWS CloudWatch).
  - Distributed tracing support for debugging API flows.

## 7. Security Measures

- **Authentication & Authorization**
  - **Better Auth** integration for secure sign-up/sign-in, JWT or session cookies.
  - Role checks on API routes to ensure users access only their data.
- **Encryption**
  - TLS for all inbound/outbound traffic.
  - AES-256 encryption at rest for database and storage.
- **Environment Variables**
  - Secure storage of API keys (LLM providers, Google Trends) in the hosting platform.
- **Input Validation & Sanitization**
  - Validate all API inputs with Zod or a similar schema library.
  - Prevent prompt injection by sanitizing user inputs before including them in LLM prompts.
- **Rate Limiting & Throttling**
  - Protect API endpoints from abuse (e.g., 5 requests/minute per user on `/api/ideate`).
- **Regular Audits & Pen Tests**
  - Follow OWASP Top 10 guidelines.
  - Periodic security reviews of dependencies and code.

## 8. Monitoring and Maintenance

- **Performance Monitoring**
  - Vercel Analytics or third-party APM (Datadog, New Relic) to track response times and error rates.
- **Error Tracking**
  - Sentry or LogRocket for capturing exceptions in API routes and client code.
- **Uptime Monitoring**
  - Pingdom or UptimeRobot to alert on downtime.
- **Database Health**
  - Automated backups, vacuuming, and alerting on slow queries via RDS/Cloud SQL dashboards.
- **Maintenance Strategies**
  - Scheduled maintenance windows for major upgrades.
  - Blue-green deployments or canary releases to minimize downtime.
  - Regular dependency updates and security patching with automated pipelines.

## 9. Conclusion and Overall Backend Summary

The IdeaLens backend is a flexible, scalable foundation designed to handle AI-driven workflows and structured data. Key strengths:

- **Modern Stack:** Next.js API routes, TypeScript, Drizzle ORM, PostgreSQL.
- **AI-First Architecture:** Dedicated endpoints and service layers for LLM integration and data fetching.
- **Scalable Infrastructure:** Serverless functions, Docker containers, managed cloud databases.
- **Robust Security & Monitoring:** Best practices for authentication, encryption, error tracking, and performance monitoring.

This setup ensures you can rapidly build and iterate on your “Cognitive Layer” without worrying about foundational infrastructure. Whether you deploy to Vercel for simplicity or containerize on AWS/GCP/Azure, you’ll have a reliable, maintainable backend ready for the unique needs of IdeaLens.