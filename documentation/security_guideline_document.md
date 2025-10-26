# Security Guidelines for IdeaLens (idealens-cognitive-starter)

This document defines the security standards and best practices tailored to the IdeaLens starter repository. It embeds security-by-design principles, ensuring a robust, maintainable, and compliant codebase as you build your AI-driven “Cognitive Layer.”

---

## 1. Security-by-Design & Governance

- **Adopt Secure Defaults:** Ensure all newly added features default to the most restrictive, secure settings. Enable authentication, encryption, and logging by default.
- **Threat Modeling:** For each new feature (e.g., LLM integration, file uploads), identify potential threats (e.g., prompt injection, data exfiltration) and mitigate early.
- **Least Privilege:** Grant services and database roles only the minimum permissions needed (e.g., read-only for analytics queries).
- **Defense in Depth:** Layer controls—network-level (firewalls), application-level (authentication), and data-level (encryption).
- **Fail Securely:** On errors or timeouts (LLM calls, third-party APIs), return generic error messages; never leak stack traces or internal paths.

## 2. Authentication & Authorization

- **Robust Authentication:** Continue using Better Auth or equivalent. Enforce strong password policies (minimum length 12+, complexity) and unique salts handled by Argon2 or bcrypt.
- **Session Management:**
  - Use secure, HTTP-only, `SameSite=Strict` cookies for session tokens.
  - Enforce idle and absolute session timeouts.
  - Provide explicit logout endpoints that invalidate sessions server-side.
- **JWT Best Practices (if used):**
  - Always specify and validate the `alg` (avoid “none”).
  - Validate `exp`, `iat`, and `aud` claims.
  - Rotate signing keys periodically; store in a vault (e.g., AWS Secrets Manager).
- **Role-Based Access Control (RBAC):**
  - Define roles (e.g., `admin`, `user`) and associated permissions.
  - Enforce server-side permission checks in every protected API route and page.
- **Multi-Factor Authentication (MFA):** Plan to offer TOTP or SMS-based MFA for elevated privileges.

## 3. Input Validation & Output Encoding

- **Server-Side Validation:** Never rely solely on client-side checks. Validate all inputs to API routes (`/api/ideate`, `/api/trends`):
  - Enforce types and value ranges (e.g., string length, numeric bounds).
  - Use a schema validation library (e.g., Zod) for structured inputs.
- **Prevent Injection Attacks:**
  - Use Drizzle ORM’s parameterized queries. Never interpolate raw user input into SQL.
  - Sanitize any dynamic shell commands or file-system paths.
- **Prompt Injection Mitigation:**
  - Sanitize or strictly structure user text before embedding in LLM prompts.
  - Use templates with clearly delimited user sections and system instructions.
- **XSS & Output Encoding:**
  - Encode all user-generated content in React (e.g., avoid `dangerouslySetInnerHTML`).
  - Implement a Content Security Policy (CSP) restricting scripts to self and vetted CDNs.
- **CSRF Protection:**
  - For state-changing API calls, implement anti-CSRF tokens. Use the synchronizer-token pattern in forms and AJAX requests.

## 4. API & Service Security

- **Enforce HTTPS (TLS ≥1.2):** All Next.js serverless routes and external API calls must use TLS.
- **Rate Limiting & Throttling:**
  - Implement per-user or per-IP rate limits on endpoints like `/api/ideate` to slow brute-force or denial-of-service attempts.
- **CORS Policy:**
  - Restrict origins to your production domain(s). Avoid wildcard (`*`).
- **Least Privilege on External API Keys:**
  - Store LLM provider keys, Google Trends keys, and other secrets in environment variables managed by a Secret Manager.
  - Ensure keys are scoped (e.g., read-only) and rotated periodically.
- **Return Minimal Data:**
  - Design API responses to include only the necessary fields (avoid sending internal IDs, debug flags).

## 5. Data Protection & Privacy

- **Encryption in Transit & At Rest:**
  - Use TLS for all network traffic.
  - Enable database encryption at rest (PostgreSQL TDE or disk-level encryption).
- **Secure Secrets Management:**
  - Never commit `.env` files with real credentials. Provide a `.env.example` with placeholder keys.
  - Integrate with HashiCorp Vault, AWS Secrets Manager, or Vercel Secrets for production.
- **PII Handling:**
  - Minimize storage of personally identifiable information.
  - If you collect PII (e.g., user emails), document retention policies and implement secure deletion procedures.
- **Logging & Sensitive Data Masking:**
  - Sanitize logs to redact tokens, passwords, or PII.
  - Use structured logging (e.g., JSON) and ship logs to a centralized, access-controlled system.

## 6. Web Application Security Hygiene

- **Security Headers:**
  - Strict-Transport-Security: `max-age=63072000; includeSubDomains; preload`
  - X-Content-Type-Options: `nosniff`
  - X-Frame-Options: `DENY` or CSP `frame-ancestors 'none'`
  - Referrer-Policy: `no-referrer` or `strict-origin-when-cross-origin`
- **Secure Cookies:**
  - `HttpOnly`, `Secure`, `SameSite=Strict` on all session/auth cookies.
- **Subresource Integrity (SRI):**
  - When loading third-party scripts/styles, include SRI hashes.
- **Disable Debug in Production:**
  - Ensure `NODE_ENV=production` and disable detailed error stacks and Next.js preview/debug features.

## 7. Infrastructure & Deployment

- **Infrastructure Hardening:**
  - Disable unused ports and services on your Docker containers and host OS.
  - Run containers with non-root users where possible.
- **TLS Configuration:**
  - Use up-to-date cipher suites. Disable SSLv3, TLS 1.0/1.1.
  - Automate certificate renewal (e.g., Let’s Encrypt).
- **Container Security:**
  - Scan Docker images for vulnerabilities (e.g., using Trivy).
  - Keep base images and dependencies current.
- **Network Segmentation:**
  - Deploy database containers on an internal network, accessible only by the application tier.

## 8. Dependency Management

- **Vet and Lock Dependencies:**
  - Use `package-lock.json` or `yarn.lock` to pin versions.
  - Periodically audit dependencies with tools like `npm audit` or Snyk.
- **Minimize Footprint:**
  - Remove unused packages to reduce attack surface.
- **Continuous Monitoring:**
  - Integrate dependency scanning into CI pipelines to catch new CVEs.

## 9. CI/CD & DevOps Security

- **Secure Build Pipelines:**
  - Store secrets in pipeline vaults (e.g., GitHub Actions secrets).
  - Limit who can modify CI configuration files.
- **Immutable Deployments:**
  - Deploy container images tagged by commit SHA. Avoid mutable `latest` tags.
- **Automated Testing:**
  - Include security checks (linting, SAST, dependency scans, contract tests) in your CI.
- **Release Management:**
  - Review code and configurations (pull requests) before merging to production branches.

## 10. Monitoring, Incident Response & Auditing

- **Real-Time Monitoring:**
  - Instrument application metrics (API latency, error rates) and alerts (e.g., PagerDuty, Slack).
- **Audit Trails:**
  - Log authentication events, permission changes, and sensitive API calls.
- **Incident Response Plan:**
  - Maintain runbooks for common scenarios (e.g., key compromise, SQL injection detection).

---

Adherence to these guidelines will help ensure that IdeaLens is secure, resilient, and trustworthy from day one. Regularly review and update this document as your architecture evolves or new threats emerge.
