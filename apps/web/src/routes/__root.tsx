import { createRootRoute, Link, Outlet } from "@tanstack/react-router";
// import { TanStackRouterDevtools } from "@tanstack/router-devtools";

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
      {/* {import.meta.env.DEV && <TanStackRouterDevtools position="bottom-right" />} */}
    </div>
  );
}