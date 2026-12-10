import { AlertCircleIcon, RefreshCwIcon } from "lucide-react";
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

interface OverviewErrorBannerProps {
  error: unknown;
  isRetrying: boolean;
  onRetry: () => void;
}

export function OverviewErrorBanner({ error, isRetrying, onRetry }: OverviewErrorBannerProps) {
  const details = error instanceof Error && error.message ? error.message : null;

  return (
    <Alert variant="destructive">
      <AlertCircleIcon />
      <AlertTitle>Error loading summary</AlertTitle>
      <AlertDescription>
        Unable to load the plant overview and critical parts summary.
        {details ? ` (${details})` : ""}
      </AlertDescription>
      <AlertAction>
        <Button variant="outline" size="sm" onClick={onRetry} disabled={isRetrying}>
          <RefreshCwIcon
            data-icon="inline-start"
            className={isRetrying ? "animate-spin" : undefined}
          />
          {isRetrying ? "Retrying..." : "Retry"}
        </Button>
      </AlertAction>
    </Alert>
  );
}
