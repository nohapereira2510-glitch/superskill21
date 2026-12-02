import { TriangleAlert } from "lucide-react";
import { Component, type ErrorInfo, type ReactNode } from "react";
import { copy } from "@/ui/lib/copy";
import { Button } from "./ui/button";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}
interface State {
  error: Error | null;
}

/** Error boundary around each screen (react skill). Friendly, neutral fallback per states.md. */
export class ErrorBoundary extends Component<Props, State> {
  override state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    console.warn("Screen error", error, info.componentStack);
  }

  override render(): ReactNode {
    if (!this.state.error) return this.props.children;
    if (this.props.fallback !== undefined) return this.props.fallback;
    return (
      <div className="flex justify-center px-4 pt-16">
        <div className="glass-3 flex max-w-sm flex-col items-center gap-4 rounded-xl p-6 text-center" role="alert">
          <TriangleAlert className="size-6 text-fg-secondary" aria-hidden="true" />
          <p className="text-sm text-fg">{copy.errorScreen}</p>
          <div className="flex gap-2">
            <Button variant="glass" onClick={() => this.setState({ error: null })}>
              Try again
            </Button>
            <Button variant="primary" onClick={() => window.location.reload()}>
              Reload
            </Button>
          </div>
        </div>
      </div>
    );
  }
}
