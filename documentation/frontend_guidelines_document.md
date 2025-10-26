# Frontend Guidelines for IdeaLens

This document outlines the frontend setup, design principles, and technologies behind the IdeaLens application. It’s written in everyday language so that anyone—technical or not—can understand how the frontend is built, why certain tools were chosen, and how to keep everything scalable, maintainable, and user-friendly.

## 1. Frontend Architecture

**Frameworks and Libraries**
- **Next.js (App Router)**: Provides server-side rendering (SSR) and static site generation (SSG) out of the box. We use its App Router to organize pages, layouts, and nested routing.
- **React**: Drives interactive UI components on the client side.
- **TypeScript**: Adds type safety to React components, API calls, and data models to catch errors early.
- **Tailwind CSS**: Utility-first styling framework for rapid, consistent UI development.
- **shadcn/ui**: A suite of pre-built, accessible components (cards, tables, dialogs) that integrate seamlessly with Tailwind.

**How It Supports Scalability, Maintainability, and Performance**
- **Scalability**: The App Router’s file-based routing and modular directory structure (`app/`, `components/`, `lib/`, `db/`) make it easy to add new pages, API endpoints, or features without tangled code.
- **Maintainability**: TypeScript and clear folder conventions ensure new team members can quickly understand where to add files and how data flows.
- **Performance**: Next.js Server Components let us fetch data (LLM calls, market APIs) on the server, sending pre-rendered HTML to users. Combined with code splitting and lazy loading, this keeps initial page loads fast.

## 2. Design Principles

We follow three core principles to deliver a user-friendly experience:

- **Usability**: Clean layouts, clear calls-to-action (CTAs), and minimal distractions help users focus on their ideas and insights.
- **Accessibility**: All components comply with WAI-ARIA guidelines. Colors meet contrast ratios, interactive elements are keyboard-navigable, and semantic HTML is used throughout.
- **Responsiveness**: Layouts and components adapt fluidly across mobile, tablet, and desktop screens using Tailwind’s responsive utilities (`sm:`, `md:`, `lg:`).

How These Principles Apply:
- Input forms prominently label fields and give immediate feedback on errors.
- Data tables and charts resize or reflow on small screens, ensuring information remains readable.
- Modal dialogs and focus traps in `shadcn/ui` ensure keyboard users can navigate dialogs without getting lost.

## 3. Styling and Theming

**Styling Approach**
- We use **Tailwind CSS** for all styling. Its utility classes keep CSS co-located with markup, reducing context switching.
- No separate CSS or SASS files—just `.tsx` files with Tailwind classes.

**Theming**
- Tailwind’s `theme` section in `tailwind.config.js` holds our custom colors and fonts.
- We use CSS custom properties (via Tailwind’s `:root` support) for dark/light mode toggling.

**Visual Style**
- Overall aesthetic: **Modern & flat** with subtle depth (shadowed cards) for hierarchy.
- Occasional **glassmorphism** effect on overlay panels—light blur and semi‐transparent backgrounds—to highlight key modals without overwhelming.

**Color Palette**
- **Primary**: #3B82F6 (blue) for buttons, links, and key highlights.
- **Secondary**: #10B981 (teal) for success states and accents.
- **Accent**: #F59E0B (amber) for warnings or special callouts.
- **Background**: #F9FAFB (light gray) in light mode; #1F2937 (dark gray) in dark mode.
- **Surface/Card**: #FFFFFF (white) in light; #111827 (near-black) in dark.
- **Neutral Text**: #111827 (dark) in light; #E5E7EB (light) in dark.

**Typography**
- **Font Family**: Inter, fallbacks: `system-ui`, `-apple-system`, `BlinkMacSystemFont`.
- **Heading scale**: 2rem (H1), 1.5rem (H2), 1.25rem (H3), ensuring clear content hierarchy.
- **Body text**: 1rem with comfortable line height (1.5).

## 4. Component Structure

- **Directory Organization**:
  - `app/`: Page and layout files, uses Next.js Server/Client Components.
  - `components/`: Reusable UI pieces.
    - `ui/`: shadcn/ui primitives (Button, Card, Table).
    - `IdeaCard.tsx`, `TrendChart.tsx`, `ReportSummary.tsx`: Custom components.
- **Why Component-Based Architecture Matters**:
  - Encapsulation: Each component handles its own UI and logic.
  - Reusability: Common patterns (cards, forms) live in one place.
  - Ease of testing: Smaller, focused components are easier to unit-test.

## 5. State Management

- **Server Data**: We use React Query (or SWR) to fetch, cache, and sync data from our Next.js API routes (`/api/ideate`, `/api/trends`).
- **Global UI State**: React Context holds theme (dark/light), user preferences, and other app-wide flags.
- **Local State**: Component-level `useState` or `useReducer` for form inputs, toggle states, and other ephemeral data.
- **Why This Approach**:
  - Network state (LLM results, trend data) stays fresh and shared across components.
  - Global settings remain accessible without prop-drilling.
  - Local state stays simple and isolated.

## 6. Routing and Navigation

- **Next.js App Router** handles all routing. Files under `app/` map directly to URL paths.
  - `app/dashboard/page.tsx` → `/dashboard`
  - `app/api/ideate/route.ts` → `/api/ideate`
- **Nested Layouts**: Shared headers, sidebars, or footers live in `layout.tsx` files to avoid repetition.
- **Client-Side Navigation**: Next.js `<Link>` optimizes prefetching and instant page transitions.
- **Protected Routes**: We wrap sensitive pages (like `/dashboard`) in an authentication check. Unauthenticated users get redirected to `/login`.

## 7. Performance Optimization

- **Server Components**: Fetch heavy data (LLM calls, market APIs) on the server to reduce client work.
- **Code Splitting & Lazy Loading**: Dynamic imports (`next/dynamic`) for large components (charts, file-uploaders).
- **Image Optimization**: Use Next.js `<Image>` for automatic resizing, format selection, and caching.
- **CSS Purging**: Tailwind removes unused classes in production builds for smaller CSS bundles.
- **Caching Layers**: React Query’s stale-while-revalidate pattern and HTTP caching headers speed up repeat visits.

## 8. Testing and Quality Assurance

- **Unit Tests**: Jest + React Testing Library for component logic and UI behavior.
- **Integration Tests**: Test API routes and database interactions using MSW (Mock Service Worker) and a test database.
- **End-to-End Tests**: Cypress or Playwright to simulate user flows (login → generate idea → view dashboard).
- **Linting & Formatting**:
  - **ESLint** with Next.js and TypeScript plugins enforces code quality.
  - **Prettier** for consistent code style.
  - Pre-commit hooks (Husky) run linting and tests before allowing commits.

## 9. Conclusion and Overall Frontend Summary

The IdeaLens frontend combines a modern tech stack—Next.js, React, TypeScript, Tailwind CSS, and shadcn/ui—with clear folder conventions and design principles focused on usability, accessibility, and performance. Its component-based architecture and robust state management ensure that new features (like LLM integrations or advanced charting) can be added with minimal friction.

By following these guidelines, any team member can understand how pages, components, and data work together. This setup streamlines development, encourages consistency, and delivers a fast, accessible experience for users mapping their startup ideas with AI assistance.

---

Questions? Feedback? Reach out to the frontend team to keep improving these guidelines and ensure IdeaLens continues to shine.