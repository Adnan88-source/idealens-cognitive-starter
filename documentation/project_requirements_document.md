# Project Requirements Document (PRD)

## 1. Project Overview

IdeaLens is a full-stack web application that acts as a “Cognitive Layer” for founders and product managers. It harnesses large language models (LLMs) and market data sources to generate, visualize, and analyze startup ideas in an interactive dashboard. Users can securely log in, submit their idea queries, and receive AI-driven product concepts, trend charts, and concise industry summaries—all in one place.

The primary purpose is to accelerate strategic and creative thinking by automating market research and ideation. Success will be measured by user engagement on the dashboard, speed and relevance of AI-generated insights, and system stability under load. By leveraging a modern Next.js starter template, IdeaLens focuses development time on core AI features instead of foundational setup.

## 2. In-Scope vs. Out-of-Scope

**In-Scope (Version 1.0)**
- User sign-up, sign-in, and session management (Better Auth)
- Protected dashboard for viewing and managing idea projects
- Text-based ideation API (`/api/ideate`) integrating with an LLM (e.g., OpenAI GPT-4)
- Market trend fetch API (`/api/trends`) using Google Trends
- Storing queries and AI outputs in PostgreSQL via Drizzle ORM
- UI components built with Tailwind CSS and shadcn/ui
- Containerized development and deployment (Docker & Docker Compose)
- Basic error handling, logging, and environment variable management

**Out-of-Scope (Planned for Later Phases)**
- Background job queue for long-running AI tasks (Inngest, Vercel KV)
- Multimodal support (image/PDF uploads and vision-capable LLMs)
- Real-time collaboration or multi-user workspaces
- Advanced analytics/dashboard charts beyond simple trend graphs
- Native mobile apps or React Native support
- Third-party integrations beyond Google Trends (e.g., social data APIs)

## 3. User Flow

1. A new user arrives at the landing page and clicks **Sign Up**, providing email and password.  After email verification, the user lands on a blank **Dashboard** page.  A left sidebar shows navigation options: “Dashboard,” “Projects,” and “Account.”
2. In the main area, the user sees an input field labeled “Enter your idea prompt.” After submitting a query (e.g., “AI for developer productivity”), the frontend calls `/api/ideate`. A loading spinner appears while the server orchestrates LLM calls and Google Trends data fetch.
3. Once complete, the dashboard dynamically displays:
   - A list of **IdeaCards** summarizing AI-generated product concepts
   - A **TrendChart** visualizing search volume over time
   - A **ReportSummary** panel with a bullet-point overview
   Results are stored in the user’s project list. The user can expand or collapse each card, save sessions, or start a new query.
4. The user can navigate to “Projects” to revisit past ideas, or “Account” to manage credentials. Signing out clears the session and redirects to the login page.

## 4. Core Features

- **Authentication**
  - Email/password sign-up and login
  - Secure session tokens (JWT or cookie-based)
  - Password reset and email verification
- **Dashboard & Navigation**
  - Left sidebar menu (Dashboard, Projects, Account)
  - Main content area for idea input and results display
- **Ideation API** (`/api/ideate`)
  - Structured prompt builder for LLM calls
  - Integration with OpenAI/Anthropic SDK
  - Error handling and rate-limit mitigation
- **Trends API** (`/api/trends`)
  - Wrapper around Google Trends API
  - Normalization of time-series data
- **Data Persistence**
  - PostgreSQL schema: Users, Projects, Ideas, MarketData, LLMOutputs
  - Drizzle ORM for type-safe queries
- **UI Components**
  - IdeaCard, TrendChart, ReportSummary, InputForm
  - Reusable shadcn/ui and Tailwind CSS styles
- **Containerization**
  - Dockerfile for web app
  - docker-compose.yml including PostgreSQL service
- **Configuration & Env Management**
  - `.env.example` with placeholders for API keys and DB URL

## 5. Tech Stack & Tools

- **Frontend**
  - Next.js (App Router) with React and Server Components
  - TypeScript
  - Tailwind CSS & shadcn/ui component library
- **Backend**
  - Next.js API Routes (serverless functions)
  - PostgreSQL relational database
  - Drizzle ORM for TypeScript-based schema and queries
- **AI & Data**
  - OpenAI GPT-4 (or alternative LLM: Anthropic, Google Gemini)
  - Google Trends API
- **Dev & Deployment**
  - Docker & Docker Compose
  - ESLint, Prettier, and TypeScript compiler
  - GitHub Actions (optional) for CI/CD

## 6. Non-Functional Requirements

- **Performance**
  - Page load time &lt; 2 seconds under normal conditions
  - API response time &lt; 1 second for cache hits; &lt; 5 seconds for fresh LLM calls
- **Security**
  - Encrypt API keys and secrets (dotenv + Vercel Secret Management)
  - Protect against OWASP Top 10 (CSRF, XSS, SQL injection)
  - Secure password storage (bcrypt)
- **Compliance & Privacy**
  - GDPR-ready data handling (user consent, data deletion)
  - Audit logging for sensitive operations
- **Usability & Accessibility**
  - WCAG 2.1 AA compliance for key pages
  - Responsive design for desktop and tablet

## 7. Constraints & Assumptions

- LLM provider supports low-latency, high-availability GPT-4 API
- Google Trends API quotas permit reasonable usage for MVP
- Docker environment available for all developers
- No immediate need for horizontal scaling or distributed databases
- Users have up-to-date browsers with JavaScript enabled

## 8. Known Issues & Potential Pitfalls

- **LLM Latency & Timeouts**: External API calls can be slow or rate-limited. Mitigation: implement retries, caching, and clear user loading states.
- **Prompt Injection Risks**: Sanitize user inputs to prevent malicious prompts. Follow security guidelines to escape user content.
- **Database Migration Drift**: Keep Drizzle schema files versioned and run migrations in CI/CD pipeline.
- **Container Port Conflicts**: Standardize Docker port mappings; document ports in README.
- **API Rate Limits**: Monitor usage, implement exponential backoff, and surface error messages to users when limits are hit.

---

This PRD serves as the definitive reference for building IdeaLens. It provides a clear scope, user journey, feature breakdown, and technical guidelines so that subsequent documents (Tech Stack, Frontend Guidelines, Backend Structure, etc.) can be drafted without ambiguity.