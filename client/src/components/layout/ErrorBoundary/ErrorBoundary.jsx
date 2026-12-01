import { Component } from "react";
import { AlertTriangle } from "lucide-react";
import { EmptyState } from "@/components/layout/EmptyState";

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto flex min-h-[60vh] max-w-lg items-center justify-center p-6">
          <EmptyState
            icon={<AlertTriangle strokeWidth={1.5} className="text-danger" />}
            title="Something went wrong"
            description={this.state.error?.message || "An unexpected UI error occurred."}
            actionLabel="Reload page"
            onAction={() => window.location.reload()}
          />
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
