# Procure AI — Fullstack Monorepo Setup Guide

## Your Environment

| Tool       | Version |
|------------|---------|
| Node.js    | v22.17.0 |
| npm        | 10.9.2  |
| pnpm       | 10.9.0  |
| Git        | 2.42.0  |
| PostgreSQL | Installed locally |

---

## Architecture Overview

```
procure-ai/
├── apps/
│   ├── web/          # React frontend (Vite + TypeScript)
│   └── server/       # Express backend (TypeScript)
├── packages/
│   └── shared/       # Shared types, schemas, utilities
├── pnpm-workspace.yaml
├── package.json      # Root workspace config
├── tsconfig.base.json
└── .gitignore
```

---

## STEP 1 — Initialize the Monorepo Root

**Location:** `d:\procure-ai`

```bash
cd d:\procure-ai
```

### 1.1 Initialize Git

```bash
git init
```

### 1.2 Create root `package.json`

```bash
pnpm init
```

Then **edit** `package.json` to look like this:

```json
{
  "name": "procure-ai",
  "private": true,
  "scripts": {
    "dev": "pnpm --parallel -r run dev",
    "dev:web": "pnpm --filter @procure-ai/web dev",
    "dev:server": "pnpm --filter @procure-ai/server dev",
    "build": "pnpm -r run build",
    "lint": "pnpm -r run lint",
    "type-check": "pnpm -r run type-check"
  },
  "engines": {
    "node": ">=22.0.0",
    "pnpm": ">=10.0.0"
  }
}
```

### 1.3 Create `pnpm-workspace.yaml`

```yaml
packages:
  - "apps/*"
  - "packages/*"
```

### 1.4 Create `.gitignore`

```gitignore
# Dependencies
node_modules/

# Build output
dist/

# Environment files
.env
.env.local
.env.*.local

# IDE
.vscode/
!.vscode/settings.json
!.vscode/extensions.json
.idea/

# OS
.DS_Store
Thumbs.db

# Logs
*.log
npm-debug.log*

# TypeScript
*.tsbuildinfo
```

### 1.5 Create `.npmrc` (important for pnpm monorepos)

```ini
shamefully-hoist=true
strict-peer-dependencies=false
```

> `shamefully-hoist=true` is needed because some packages (like Shadcn's dependencies) expect flat `node_modules`.

### 1.6 Create shared TypeScript base config `tsconfig.base.json`

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "lib": ["ES2022"],
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "noUncheckedIndexedAccess": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  }
}
```

### 1.7 Create folder structure

```bash
mkdir apps\web
mkdir apps\server
mkdir packages\shared
```

### ✅ Checkpoint — After Step 1 you should have:

```
procure-ai/
├── apps/
│   ├── web/
│   └── server/
├── packages/
│   └── shared/
├── .gitignore
├── .npmrc
├── package.json
├── pnpm-workspace.yaml
└── tsconfig.base.json
```

---

## STEP 2 — Set Up the Shared Package

**Location:** `d:\procure-ai\packages\shared`

### 2.1 Initialize

```bash
cd packages\shared
pnpm init
```

Edit `package.json`:

```json
{
  "name": "@procure-ai/shared",
  "version": "0.0.1",
  "private": true,
  "type": "module",
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "scripts": {
    "type-check": "tsc --noEmit",
    "lint": "eslint src/"
  }
}
```

### 2.2 Create `tsconfig.json`

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include": ["src/**/*"]
}
```

### 2.3 Create source structure

```bash
mkdir src
```

Create `src/index.ts`:

```typescript
// Re-export all shared types, schemas, and utilities
export * from "./types";
```

Create `src/types.ts`:

```typescript
// Shared types between frontend and backend

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
```

### 2.4 Install shared dependencies

```bash
cd d:\procure-ai
pnpm add -D typescript --filter @procure-ai/shared
```

### ✅ Checkpoint — Shared package structure:

```
packages/shared/
├── src/
│   ├── index.ts
│   └── types.ts
├── package.json
└── tsconfig.json
```

---

## STEP 3 — Set Up the Backend (Express + TypeScript)

**Location:** `d:\procure-ai\apps\server`

### 3.1 Initialize

```bash
cd apps\server
pnpm init
```

Edit `package.json`:

```json
{
  "name": "@procure-ai/server",
  "version": "0.0.1",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js",
    "type-check": "tsc --noEmit",
    "lint": "eslint src/"
  }
}
```

### 3.2 Create `tsconfig.json`

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "./dist",
    "rootDir": "./src",
    "lib": ["ES2022"],
    "types": ["node"]
  },
  "include": ["src/**/*"],
  "exclude": ["dist", "node_modules"]
}
```

### 3.3 Install backend dependencies

Run all from the **monorepo root** (`d:\procure-ai`):

```bash
# Runtime dependencies
pnpm add express pg cors dotenv --filter @procure-ai/server

# Dev dependencies
pnpm add -D typescript tsx @types/node @types/express @types/cors @types/pg --filter @procure-ai/server

# Link the shared package
pnpm add @procure-ai/shared --workspace --filter @procure-ai/server
```

> **Why `tsx`?** It's the modern replacement for `ts-node`. Faster, zero-config, supports ESM natively. Perfect for dev with `--watch`.

### 3.4 Create source structure

```bash
mkdir apps\server\src
mkdir apps\server\src\routes
mkdir apps\server\src\middleware
mkdir apps\server\src\db
mkdir apps\server\src\config
```

### 3.5 Create `apps/server/src/config/env.ts`

```typescript
import "dotenv/config";

export const env = {
  PORT: Number(process.env.PORT) || 3001,
  NODE_ENV: process.env.NODE_ENV || "development",
  DATABASE_URL:
    process.env.DATABASE_URL ||
    "postgresql://postgres:postgres@localhost:5432/procure_ai",
  CORS_ORIGIN: process.env.CORS_ORIGIN || "http://localhost:5173",
} as const;
```

### 3.6 Create `apps/server/src/db/pool.ts`

```typescript
import pg from "pg";
import { env } from "../config/env.js";

const { Pool } = pg;

export const pool = new Pool({
  connectionString: env.DATABASE_URL,
});

// Test the connection on startup
pool.query("SELECT NOW()").then(() => {
  console.log("✓ Database connected");
}).catch((err) => {
  console.error("✗ Database connection failed:", err.message);
});
```

### 3.7 Create `apps/server/src/db/schema.sql`

```sql
-- Run this manually in psql or pgAdmin to create the database and initial schema

CREATE DATABASE procure_ai;

-- Connect to procure_ai, then run:

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS health_check (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  checked_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 3.8 Create `apps/server/src/middleware/error-handler.ts`

```typescript
import type { ErrorRequestHandler } from "express";

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  console.error("Unhandled error:", err);

  const status = err.status || 500;
  const message =
    process.env.NODE_ENV === "production"
      ? "Internal server error"
      : err.message || "Internal server error";

  res.status(status).json({
    success: false,
    data: null,
    error: message,
  });
};
```

### 3.9 Create `apps/server/src/routes/health.ts`

```typescript
import { Router } from "express";
import { pool } from "../db/pool.js";

export const healthRouter = Router();

healthRouter.get("/health", async (_req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");
    res.json({
      success: true,
      data: {
        status: "ok",
        timestamp: result.rows[0].now,
      },
    });
  } catch {
    res.status(503).json({
      success: false,
      data: null,
      error: "Database connection failed",
    });
  }
});
```

### 3.10 Create `apps/server/src/index.ts`

```typescript
import express from "express";
import cors from "cors";
import { env } from "./config/env.js";
import { errorHandler } from "./middleware/error-handler.js";
import { healthRouter } from "./routes/health.js";

const app = express();

// Middleware
app.use(cors({ origin: env.CORS_ORIGIN }));
app.use(express.json());

// Routes
app.use("/api", healthRouter);

// Error handler (must be last)
app.use(errorHandler);

app.listen(env.PORT, () => {
  console.log(`Server running on http://localhost:${env.PORT}`);
  console.log(`Environment: ${env.NODE_ENV}`);
});
```

### 3.11 Create `.env` file for server

Create `apps/server/.env`:

```env
PORT=3001
NODE_ENV=development
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/procure_ai
CORS_ORIGIN=http://localhost:5173
```

> ⚠️ Replace `YOUR_PASSWORD` with your actual PostgreSQL password.

### ✅ Checkpoint — Backend structure:

```
apps/server/
├── src/
│   ├── config/
│   │   └── env.ts
│   ├── db/
│   │   ├── pool.ts
│   │   └── schema.sql
│   ├── middleware/
│   │   └── error-handler.ts
│   ├── routes/
│   │   └── health.ts
│   └── index.ts
├── .env
├── package.json
└── tsconfig.json
```

**Test it:**

```bash
# From monorepo root
pnpm dev:server
```

Visit `http://localhost:3001/api/health` — you should see a JSON response.

---

## STEP 4 — Set Up the Frontend (Vite + React + TypeScript)

**Location:** `d:\procure-ai\apps\web`

### 4.1 Scaffold with Vite

Run from the **monorepo root**:

```bash
cd d:\procure-ai
pnpm create vite apps/web --template react-ts
```

> When prompted, the template is `react-ts`. If it asks about a framework, select **React** → **TypeScript**.

### 4.2 Edit `apps/web/package.json`

After Vite scaffolds, **update** the `name` field and add the shared package:

```json
{
  "name": "@procure-ai/web",
  "private": true,
  "version": "0.0.1",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "type-check": "tsc --noEmit",
    "lint": "eslint src/"
  }
}
```

> Keep any `dependencies` and `devDependencies` that Vite generated. Just update the fields shown above.

### 4.3 Install frontend dependencies

From the **monorepo root**:

```bash
# Install all Vite-generated deps first
pnpm install

# Link shared package
pnpm add @procure-ai/shared --workspace --filter @procure-ai/web
```

### 4.4 Update `apps/web/tsconfig.json`

Replace the Vite-generated `tsconfig.json` with:

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "jsx": "react-jsx",
    "outDir": "./dist",
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src/**/*", "vite-env.d.ts"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

Keep `tsconfig.node.json` as Vite generated it (or confirm it exists).

### 4.5 Update `apps/web/vite.config.ts`

```typescript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:3001",
        changeOrigin: true,
      },
    },
  },
});
```

> The proxy config means frontend requests to `/api/*` automatically forward to the backend. No CORS issues during development.

### ✅ Checkpoint — Test Vite:

```bash
pnpm dev:web
```

Visit `http://localhost:5173` — you should see the default Vite + React page.

---

## STEP 5 — Install & Configure Tailwind CSS v4

**Location:** `d:\procure-ai\apps\web`

> Tailwind CSS v4 uses a new CSS-first configuration. No `tailwind.config.js` needed.

### 5.1 Install Tailwind

```bash
pnpm add -D tailwindcss @tailwindcss/vite --filter @procure-ai/web
```

### 5.2 Add the Vite plugin

Update `apps/web/vite.config.ts`:

```typescript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:3001",
        changeOrigin: true,
      },
    },
  },
});
```

### 5.3 Update CSS entry file

Replace the contents of `apps/web/src/index.css` with:

```css
@import "tailwindcss";
```

That's it. Tailwind v4 auto-detects your source files.

### 5.4 Clean up Vite defaults

- Delete `apps/web/src/App.css` (we'll use Tailwind instead)
- Replace `apps/web/src/App.tsx` with:

```tsx
function App() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <h1 className="text-4xl font-bold text-gray-900">
        Procure AI
      </h1>
    </div>
  );
}

export default App;
```

### ✅ Checkpoint — Tailwind working:

```bash
pnpm dev:web
```

You should see "Procure AI" centered, bold, on a light gray background.

---

## STEP 6 — Install & Configure Shadcn UI

**Location:** `d:\procure-ai\apps\web`

> Shadcn UI is NOT a package — it's a CLI that copies component source code into your project.

### 6.1 Initialize Shadcn

```bash
cd apps\web
pnpm dlx shadcn@latest init
```

When prompted, choose these options:
- **Style:** New York
- **Base color:** Neutral (or your preference)
- **CSS variables for theming:** Yes

> This will create `components.json` and update your CSS with theme variables.

### 6.2 Verify `components.json`

After init, check that `components.json` has the correct alias configuration:

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": false,
  "tsx": true,
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib",
    "hooks": "@/hooks"
  }
}
```

> Make sure `"rsc": false` — you're NOT using Next.js/React Server Components.

### 6.3 Install commonly-used components

Install the full set of Shadcn components you'll need for a dashboard:

```bash
pnpm dlx shadcn@latest add button card input label table badge dialog dropdown-menu select separator sheet sidebar skeleton tabs textarea toast tooltip avatar checkbox command form navigation-menu popover scroll-area sonner switch
```

> This copies each component's source into `src/components/ui/`. You own the code — you can customize anything.

### 6.4 Install required peer dependencies

Shadcn uses `react-hook-form` and `zod` for forms. Install them:

```bash
pnpm add react-hook-form @hookform/resolvers zod --filter @procure-ai/web
```

### ✅ Checkpoint — Shadcn working:

Update `App.tsx` to test a Button:

```tsx
import { Button } from "@/components/ui/button";

function App() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-gray-900">Procure AI</h1>
        <Button>Click me</Button>
      </div>
    </div>
  );
}

export default App;
```

Verify the styled button renders correctly.

---

## STEP 7 — Install & Configure TanStack Router

**Location:** `d:\procure-ai\apps\web`

> TanStack Router uses **file-based routing** — files inside `src/routes/` automatically become routes.

### 7.1 Install

```bash
pnpm add @tanstack/react-router --filter @procure-ai/web
pnpm add -D @tanstack/router-plugin @tanstack/router-devtools --filter @procure-ai/web
```

### 7.2 Add the Vite plugin

Update `apps/web/vite.config.ts`:

```typescript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { TanStackRouterVite } from "@tanstack/router-plugin/vite";
import path from "path";

export default defineConfig({
  plugins: [
    TanStackRouterVite({ quoteStyle: "double" }),
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:3001",
        changeOrigin: true,
      },
    },
  },
});
```

> **Important:** `TanStackRouterVite()` MUST come before `react()` in the plugins array.

### 7.3 Create the route tree

Create `apps/web/src/routes/__root.tsx`:

```tsx
import { createRootRoute, Outlet } from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/router-devtools";

export const Route = createRootRoute({
  component: RootLayout,
});

function RootLayout() {
  return (
    <>
      <Outlet />
      {import.meta.env.DEV && <TanStackRouterDevtools position="bottom-right" />}
    </>
  );
}
```

Create `apps/web/src/routes/index.tsx` (the `/` route):

```tsx
import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function HomePage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-gray-900">Procure AI</h1>
        <p className="text-muted-foreground">Dashboard is under construction</p>
        <Button>Get Started</Button>
      </div>
    </div>
  );
}
```

### 7.4 Create the router instance

Create `apps/web/src/router.ts`:

```typescript
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const router = createRouter({ routeTree });

// Type-safe router declaration
declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
```

> `routeTree.gen.ts` is **auto-generated** by the TanStack Router Vite plugin when you run `dev`. Don't create it manually.

### 7.5 Update `apps/web/src/main.tsx`

```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "@tanstack/react-router";
import { router } from "./router";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
);
```

### 7.6 Delete `App.tsx`

You don't need it anymore — routes handle all page rendering.

```bash
del apps\web\src\App.tsx
```

### ✅ Checkpoint — TanStack Router working:

```bash
pnpm dev:web
```

- You should see the "Procure AI" homepage at `http://localhost:5173`
- The TanStack Router Devtools panel should appear in the bottom-right corner
- A file `apps/web/src/routeTree.gen.ts` should have been auto-generated

---

## STEP 8 — Install & Configure TanStack Query

**Location:** `d:\procure-ai\apps\web`

### 8.1 Install

```bash
pnpm add @tanstack/react-query --filter @procure-ai/web
pnpm add -D @tanstack/react-query-devtools --filter @procure-ai/web
```

### 8.2 Create the query client

Create `apps/web/src/lib/query-client.ts`:

```typescript
import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60, // 1 minute
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});
```

### 8.3 Create a typed fetch utility

Create `apps/web/src/lib/api.ts`:

```typescript
import type { ApiResponse } from "@procure-ai/shared";

const BASE_URL = "/api";

export async function apiFetch<T>(
  endpoint: string,
  options?: RequestInit,
): Promise<T> {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || `Request failed: ${response.status}`);
  }

  const json: ApiResponse<T> = await response.json();

  if (!json.success) {
    throw new Error(json.error || "Unknown error");
  }

  return json.data;
}
```

### 8.4 Update `apps/web/src/main.tsx`

```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "@tanstack/react-router";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { queryClient } from "./lib/query-client";
import { router } from "./router";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  </StrictMode>
);
```

### 8.5 Test with a health check query

Create `apps/web/src/hooks/use-health.ts`:

```typescript
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";

interface HealthData {
  status: string;
  timestamp: string;
}

export function useHealth() {
  return useQuery({
    queryKey: ["health"],
    queryFn: () => apiFetch<HealthData>("/health"),
  });
}
```

Update `apps/web/src/routes/index.tsx`:

```tsx
import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useHealth } from "@/hooks/use-health";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function HomePage() {
  const { data, isLoading, isError } = useHealth();

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-gray-900">Procure AI</h1>
        <p className="text-muted-foreground">Dashboard is under construction</p>
        <div className="flex items-center justify-center gap-2">
          <span className="text-sm">API Status:</span>
          {isLoading && <Badge variant="secondary">Checking...</Badge>}
          {isError && <Badge variant="destructive">Offline</Badge>}
          {data && <Badge variant="default">Online</Badge>}
        </div>
        <Button>Get Started</Button>
      </div>
    </div>
  );
}
```

### ✅ Checkpoint — TanStack Query working:

```bash
# Terminal 1
pnpm dev:server

# Terminal 2
pnpm dev:web
```

Visit `http://localhost:5173`. You should see:
- "API Status: Online" (green badge) if server is running
- "API Status: Offline" (red badge) if server is not running
- React Query Devtools in the bottom-left corner

---

## STEP 9 — Add a Dashboard Route Example

This validates everything works together: routing, Shadcn, Tailwind, Query.

### 9.1 Create `apps/web/src/routes/dashboard.tsx`

```tsx
import { createFileRoute } from "@tanstack/react-router";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const Route = createFileRoute("/dashboard")({
  component: DashboardPage,
});

function DashboardPage() {
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <h1 className="text-3xl font-bold mb-8">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard title="Total Requests" value="1,234" />
        <MetricCard title="Active Suppliers" value="56" />
        <MetricCard title="Pending Approvals" value="12" />
        <MetricCard title="Savings (YTD)" value="€142,500" />
      </div>
    </div>
  );
}

function MetricCard({ title, value }: { title: string; value: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-bold">{value}</p>
      </CardContent>
    </Card>
  );
}
```

### 9.2 Update root layout with navigation

Update `apps/web/src/routes/__root.tsx`:

```tsx
import { createRootRoute, Link, Outlet } from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/router-devtools";

export const Route = createRootRoute({
  component: RootLayout,
});

function RootLayout() {
  return (
    <div className="min-h-screen">
      <nav className="border-b bg-white px-6 py-3">
        <div className="flex items-center gap-6">
          <span className="text-lg font-bold">Procure AI</span>
          <Link to="/" className="text-sm hover:underline [&.active]:font-bold">
            Home
          </Link>
          <Link to="/dashboard" className="text-sm hover:underline [&.active]:font-bold">
            Dashboard
          </Link>
        </div>
      </nav>
      <Outlet />
      {import.meta.env.DEV && <TanStackRouterDevtools position="bottom-right" />}
    </div>
  );
}
```

### ✅ Checkpoint — Full integration test:

Navigate between `/` and `/dashboard`. Both should render correctly with Shadcn components, Tailwind styling, and active link highlighting.

---

## STEP 10 — Final Monorepo Validation

### 10.1 Install all dependencies from root

```bash
cd d:\procure-ai
pnpm install
```

### 10.2 Create the PostgreSQL database

Open pgAdmin (or your PostgreSQL tool) and run:

```sql
CREATE DATABASE procure_ai;
```

Or if `psql` is on PATH:

```bash
psql -U postgres -c "CREATE DATABASE procure_ai;"
```

### 10.3 Run both apps simultaneously

```bash
pnpm dev
```

This runs `pnpm dev:web` and `pnpm dev:server` in parallel.

### 10.4 Verify everything

| Check | URL | Expected |
|-------|-----|----------|
| Backend health | http://localhost:3001/api/health | `{ success: true, data: { status: "ok", ... }}` |
| Frontend home | http://localhost:5173 | "Procure AI" with green "Online" badge |
| Dashboard | http://localhost:5173/dashboard | 4 metric cards |
| Router devtools | bottom-right corner | Panel with route tree |
| Query devtools | bottom-left corner | Panel with "health" query |

### 10.5 First commit

```bash
git add .
git commit -m "feat: initial monorepo setup with fullstack dashboard scaffold"
```

---

## Final Project Structure

```
procure-ai/
├── apps/
│   ├── web/                           # React frontend
│   │   ├── src/
│   │   │   ├── components/ui/         # Shadcn components (auto-generated)
│   │   │   ├── hooks/
│   │   │   │   └── use-health.ts
│   │   │   ├── lib/
│   │   │   │   ├── api.ts
│   │   │   │   ├── query-client.ts
│   │   │   │   └── utils.ts           # (created by Shadcn)
│   │   │   ├── routes/
│   │   │   │   ├── __root.tsx
│   │   │   │   ├── index.tsx
│   │   │   │   └── dashboard.tsx
│   │   │   ├── main.tsx
│   │   │   ├── router.ts
│   │   │   ├── routeTree.gen.ts       # (auto-generated, do NOT edit)
│   │   │   └── index.css
│   │   ├── components.json
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── tsconfig.node.json
│   │   └── vite.config.ts
│   └── server/                        # Express backend
│       ├── src/
│       │   ├── config/
│       │   │   └── env.ts
│       │   ├── db/
│       │   │   ├── pool.ts
│       │   │   └── schema.sql
│       │   ├── middleware/
│       │   │   └── error-handler.ts
│       │   ├── routes/
│       │   │   └── health.ts
│       │   └── index.ts
│       ├── .env
│       ├── package.json
│       └── tsconfig.json
├── packages/
│   └── shared/                        # Shared types & schemas
│       ├── src/
│       │   ├── index.ts
│       │   └── types.ts
│       ├── package.json
│       └── tsconfig.json
├── .gitignore
├── .npmrc
├── package.json
├── pnpm-workspace.yaml
└── tsconfig.base.json
```

---

## Quick Reference Commands

| Command | What it does |
|---------|-------------|
| `pnpm dev` | Start both frontend + backend |
| `pnpm dev:web` | Start frontend only |
| `pnpm dev:server` | Start backend only |
| `pnpm build` | Build all packages |
| `pnpm add <pkg> --filter @procure-ai/web` | Add dependency to frontend |
| `pnpm add <pkg> --filter @procure-ai/server` | Add dependency to backend |
| `pnpm dlx shadcn@latest add <component>` | Add a new Shadcn component |
