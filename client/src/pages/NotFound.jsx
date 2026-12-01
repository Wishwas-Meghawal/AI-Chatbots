import { Link } from "react-router-dom";
import { AlertTriangle, Compass } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/layout/EmptyState";

export default function NotFound({ variant = "404" }) {
  const isRouteError = variant === "error";

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-lg items-center justify-center px-4 py-16">
      <EmptyState
        icon={
          isRouteError ? (
            <AlertTriangle className="text-danger" strokeWidth={1.5} />
          ) : (
            <Compass strokeWidth={1.5} />
          )
        }
        title={isRouteError ? "Unable to load this route" : "404 — Page not found"}
        description={
          isRouteError
            ? "An unexpected error occurred while rendering this view."
            : "The conversation or page you requested could not be found."
        }
        action={
          <Button asChild size="sm">
            <Link to="/">Return home</Link>
          </Button>
        }
      />
    </div>
  );
}
