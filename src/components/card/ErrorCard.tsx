import { AlertTriangleIcon, RefreshCwIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { cn } from "@/lib/utils";

interface ErrorCardProps {
  title: string;
  description?: string;
  error?: unknown;
  onRetry?: () => void;
  className?: string;
}

function getErrorMessage(error: unknown): string | null {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }
  return null;
}

export function ErrorCard({ title, description, error, onRetry, className }: ErrorCardProps) {
  const errorMessage = getErrorMessage(error);

  return (
    <Card className={cn(className)}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
      </CardHeader>
      <CardContent>
        <Empty className="border border-dashed p-8">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <AlertTriangleIcon className="text-destructive" />
            </EmptyMedia>
            <EmptyTitle className="text-base">Unable to load data</EmptyTitle>
            <EmptyDescription>
              {errorMessage ?? "Something went wrong while fetching this section."}
            </EmptyDescription>
          </EmptyHeader>
          {onRetry ? (
            <EmptyContent>
              <Button variant="outline" size="sm" onClick={onRetry}>
                <RefreshCwIcon data-icon="inline-start" />
                Retry
              </Button>
            </EmptyContent>
          ) : null}
        </Empty>
      </CardContent>
    </Card>
  );
}
