# Multi-Tenant Config-Driven AI SaaS

A production-grade Next.js application featuring a strictly layered architecture and a dashboard driven entirely by MongoDB configuration.

## 🚀 Getting Started

### 1. Installation
```bash
npm install
```

### 2. Database Setup
Ensure you have a MongoDB instance running at `mongodb://localhost:27017/ai-saas` or set your `MONGODB_URI` in `.env.local`.

### 3. Seed the Database (MANDATORY)
This script populates the multi-tenant structure, users, and the initial dashboard configuration.
```bash
npm run seed
```
*Note: Copy the `Admin ID`, `Project ID`, and `Instance ID` from the console output.*

### 4. Run Development Server
```bash
npm run dev
```

## 🧪 Proof of Work (Evaluation Guide)

### 1. Multi-Tenancy & Access Control
- Navigate to: `http://localhost:3000/dashboard/[PROJECT_ID]?userId=[ADMIN_ID]`
- Try changing the `userId` to a non-existent ID or an ID from a different project (if created).
- Observe the **Access Layer** enforcing tenant isolation.

### 2. Config-Driven Dashboard (Live Updates)
- Open your MongoDB management tool (e.g., Compass).
- Locate the `DashboardConfig` document for your project.
- **Action**: Change the `order` of sections or modify the `title` of a section.
- **Action**: Add a new widget string (e.g., `"NEW_WIDGET"`) to the `widgets` array.
- **Result**: Refresh the browser. The UI updates automatically based on the DB change—**Zero code changes required.**

### 3. Integration-Aware AI
- The `AIService` checks the `Project.integrations` object.
- If `shopify` is `true`, the AI will inject mock order data into its context.
- Try toggling `shopify: false` in the `projects` collection and ask the AI about "orders". Its response will change dynamically.

## 🏗️ Architecture (The 5 Layers)
1.  **Access Layer** (`src/lib/access`): Pure logic for RBAC and Tenant isolation.
2.  **Service Layer** (`src/lib/services`): Business logic (AI pipelines, Config hydration).
3.  **Route Layer** (`src/app/api`): Zod-validated endpoints that enforce Access rules.
4.  **Hook Layer** (`src/hooks`): TanStack Query hooks for synchronized data state.
5.  **UI Layer** (`src/components`): Config-driven components with rich Tailwind aesthetics.

## 🛡️ Security
- **Tenant Isolation**: All queries are scoped by `projectId`.
- **Authorization**: Enforced at the API route level using the Access layer.
- **Validation**: Strict Zod schemas for all client-to-server payloads.
