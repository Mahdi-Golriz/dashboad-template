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