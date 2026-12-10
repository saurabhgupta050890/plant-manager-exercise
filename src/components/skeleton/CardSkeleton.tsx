import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface CardSkeletonProps {
  showFooter?: boolean;
  className?: string;
}

export function CardSkeleton({ showFooter = true, className }: CardSkeletonProps) {
  return (
    <Card className={cn(className)}>
      <CardHeader>
        <Skeleton className="h-4 w-28" />
        <Skeleton className="col-start-2 row-start-1 size-5 justify-self-end rounded-md" />
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <Skeleton className="h-8 w-24" />
        <Skeleton className="h-3.5 w-40" />
      </CardContent>
      {showFooter ? (
        <CardFooter className="flex gap-2">
          <Skeleton className="h-5 w-16 rounded-2xl" />
          <Skeleton className="h-5 w-20 rounded-2xl" />
        </CardFooter>
      ) : null}
    </Card>
  );
}
