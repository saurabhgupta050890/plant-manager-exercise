import { QueryErrorResetBoundary } from "@tanstack/react-query";
import { Suspense, type ReactNode } from "react";
import { ErrorBoundary, type FallbackProps } from "react-error-boundary";
import { ErrorCard } from "./card/ErrorCard";

interface QueryBoundaryProps {
  fallback: ReactNode;
  errorTitle: string;
  errorDescription?: string;
  errorFallback?: (props: FallbackProps) => ReactNode;
  className?: string;
  children: ReactNode;
}

export function QueryBoundary({
  fallback,
  errorTitle,
  errorDescription,
  errorFallback,
  className,
  children,
}: QueryBoundaryProps) {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <ErrorBoundary
          onReset={reset}
          fallbackRender={(props) =>
            errorFallback ? (
              errorFallback(props)
            ) : (
              <ErrorCard
                title={errorTitle}
                description={errorDescription}
                error={props.error}
                onRetry={() => props.resetErrorBoundary()}
                className={className}
              />
            )
          }
        >
          <Suspense fallback={fallback}>{children}</Suspense>
        </ErrorBoundary>
      )}
    </QueryErrorResetBoundary>
  );
}
