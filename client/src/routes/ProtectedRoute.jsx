import { Link, Navigate, Outlet, useLocation } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Spinner } from "@/components/ui/Spinner";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/layout/EmptyState";

export function ProtectedRoute({ roles }) {
  const { status, user } = useAuth();
  const location = useLocation();

  if (status === "loading") {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner size="lg" label="Verifying session" />
      </div>
    );
  }

  if (status !== "authenticated" || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-lg items-center justify-center px-4 py-12">
        <EmptyState
          icon={<ShieldAlert className="text-danger" strokeWidth={1.5} />}
          title="Access restricted"
          description="You do not have permission to view this page. Administrator privileges are required."
          action={
            <Button asChild variant="secondary" size="sm">
              <Link to="/">Return home</Link>
            </Button>
          }
        />
      </div>
    );
  }

  return <Outlet />;
}

export default ProtectedRoute;
