# Tech Stack Document for IdeaLens

This document explains the technology choices behind the IdeaLens project in everyday language. Each section describes what we’ve chosen, why we chose it, and how it helps you build a great product without getting lost in technical detail.

## 1. Frontend Technologies

These tools power the user interface—the part your users interact with directly.

- **Next.js (App Router)**
  - Why: Gives us fast, server-rendered pages for a snappy first load. We can fetch data on the server before sending the page to the browser.
  - Benefit: Users see content immediately, even before all JavaScript loads.

- **React**
  - Why: A popular library for building dynamic interfaces with reusable components.
  - Benefit: Makes it easy to break the UI into small, testable pieces (e.g., idea cards, charts).

- **TypeScript**
  - Why: Adds type checks to JavaScript, catching mistakes early.
  - Benefit: More reliable code when handling complex data from AI models and external APIs.

- **Tailwind CSS**
  - Why: Utility-first styling lets us build custom designs quickly without writing a lot of CSS from scratch.
  - Benefit: Consistent look and feel, and rapid prototyping of new layouts.

- **shadcn/ui**
  - Why: A ready-made library of styled components (cards, tables, buttons).
  - Benefit: Speeds up UI development and ensures visual consistency.

- **Charting Library (Recharts)**
  - Why: Enables us to turn market data into interactive graphs and charts.
  - Benefit: Users can easily explore trends and insights at a glance.

- **State Management (React Query or SWR)**
  - Why: Simplifies fetching and caching data from our backend endpoints.
  - Benefit: Less boilerplate, automatic updates when data changes.

- **File Upload Components**
  - Why: Allows users to upload documents or images for multimodal AI analysis.
  - Benefit: Supports vision-enabled AI features like chart or report summarization.

## 2. Backend Technologies

These tools run behind the scenes to process data, talk to external services, and store information.

- **Next.js API Routes**
  - Why: Gives us serverless functions right alongside our pages.
  - Benefit: Easy to call AI models, fetch external data, and return results to the frontend.

- **LLM SDKs (OpenAI, Anthropic, Google)**
  - Why: Official libraries for talking to large language models.
  - Benefit: Secure, supported way to send prompts and receive AI-generated content.

- **PostgreSQL**
  - Why: A proven, relational database for structured data.
  - Benefit: Reliable storage for users, projects, ideas, trend data, and AI outputs.

- **Drizzle ORM**
  - Why: A type-safe layer that sits between our code and the database.
  - Benefit: Makes database queries easier to write and less error-prone.

- **Drizzle Schema Files**
  - Why: Define database tables for authentication, ideas, market data, and projects.
  - Benefit: Clear data models and straightforward migrations.

- **Web Scraping (Cheerio, Puppeteer)**
  - Why: Allows us to extract data from websites when APIs don’t exist.
  - Benefit: Flexible way to gather market research or industry reports.

- **Job Queue (Inngest or Vercel KV)**
  - Why: Handles slow AI calls in the background to avoid timeouts.
  - Benefit: Better user experience—long tasks don’t block the interface.

## 3. Infrastructure and Deployment

These choices make sure the application runs reliably, scales with demand, and is easy to update.

- **Docker & Docker Compose**
  - Why: Containerize the app, database, and any microservices.
  - Benefit: Developers work in identical environments; deployment is predictable.

- **Version Control (Git & GitHub)**
  - Why: Tracks code changes and supports collaboration.
  - Benefit: Easy rollback, code reviews, and team coordination.

- **CI/CD (GitHub Actions)**
  - Why: Automates testing and deployment whenever code is merged.
  - Benefit: Quick feedback on errors and fast, dependable releases.

- **Hosting (Vercel or Cloud Provider)**
  - Why: Optimized for Next.js, with built-in support for serverless functions.
  - Benefit: Automatic scaling, global edge network for fast page loads.

- **Environment Variable Management**
  - Why: Securely store API keys and secrets in a `.env` file (with example file in repo).
  - Benefit: Keeps sensitive information out of source control.

## 4. Third-Party Integrations

Services and APIs that extend functionality without reinventing the wheel.

- **Better Auth**
  - Why: Provides secure sign-up, sign-in, and session management.
  - Benefit: Saves implementation time and follows best-practice security patterns.

- **Google Trends API**
  - Why: Fetches real-time search trend data.
  - Benefit: Helps founders visualize market interest and validate ideas.

- **LLM Providers (OpenAI, Anthropic, Google)**
  - Why: Supplies the core AI engine for idea generation and analysis.
  - Benefit: Access to cutting-edge language models for cognitive features.

- **Analytics (optional)**
  - Why: Tools like Google Analytics or Plausible to track usage patterns.
  - Benefit: Insights into user behavior to inform future improvements.

## 5. Security and Performance Considerations

Actions we’ve taken to protect data and keep the app running smoothly.

- **Authentication & Authorization**
  - Better Auth handles secure user sessions and token management.

- **Data Protection**
  - Environment variables for all API keys.
  - HTTPS enforced by hosting platform.

- **Prompt Injection Mitigation**
  - Sanitize and validate user inputs before sending to the AI models.

- **Performance Optimizations**
  - Server-Side Rendering (SSR) and Server Components for fast initial loads.
  - Background job queue for long-running AI tasks.
  - Caching of frequent API responses (e.g., Google Trends data).

- **Code Quality**
  - TypeScript for type safety.
  - ESLint and Prettier for consistent formatting.
  - Unit and integration tests to catch regressions early.

## 6. Conclusion and Overall Tech Stack Summary

We chose this stack to give IdeaLens:

- **Speed**: Fast page loads with SSR and server-rendered components.
- **Reliability**: Proven tools (PostgreSQL, Docker, GitHub Actions) ensure stability.
- **Scalability**: Serverless functions, containerization, and auto-scaling hosting.
- **Developer Productivity**: TypeScript, pre-built UI components, and integrated CI/CD.
- **Security**: Best practices around authentication, secret management, and input validation.

Unique to IdeaLens is the **Cognitive Layer**, powered by serverless API routes and background job queues that orchestrate calls to AI models and data sources. This combination of modern web technologies and AI integrations makes IdeaLens a robust platform for founders and product managers to map, validate, and refine startup ideas with confidence.