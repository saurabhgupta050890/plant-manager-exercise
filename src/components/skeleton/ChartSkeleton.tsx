import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface ChartSkeletonProps {
  title?: string;
  description?: string;
  variant?: "bar" | "pie" | "area";
  className?: string;
}

const BAR_HEIGHTS = ["h-24", "h-36", "h-20", "h-44", "h-32", "h-40", "h-28", "h-36"] as const;

export function ChartSkeleton({
  title,
  description,
  variant = "bar",
  className,
}: ChartSkeletonProps) {
  return (
    <Card className={cn(className)}>
      <CardHeader>
        {title ? <CardTitle>{title}</CardTitle> : <Skeleton className="h-5 w-44" />}
        {description ? (
          <CardDescription>{description}</CardDescription>
        ) : (
          <Skeleton className="h-4 w-60" />
        )}
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {variant === "pie" ? (
          <div className="flex h-60 flex-col items-center justify-center gap-4 sm:flex-row sm:gap-8">
            <Skeleton className="size-44 shrink-0 rounded-full" />
            <div className="flex flex-col gap-2.5">
              <Skeleton className="h-3.5 w-28" />
              <Skeleton className="h-3.5 w-32" />
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-3.5 w-36" />
              <Skeleton className="h-3.5 w-28" />
            </div>
          </div>
        ) : (
          <div className="flex h-60 items-end gap-3 pt-4">
            {BAR_HEIGHTS.map((heightClass, index) => (
              <Skeleton
                key={index}
                className={cn("flex-1 rounded-t-xl rounded-b-sm", heightClass)}
              />
            ))}
          </div>
        )}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-1">
          <Skeleton className="h-3.5 w-20" />
          <Skeleton className="h-3.5 w-20" />
          <Skeleton className="h-3.5 w-20" />
        </div>
      </CardContent>
    </Card>
  );
}
