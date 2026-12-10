import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TableCell, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

interface TableRowsSkeletonProps {
  rows?: number;
  columns?: number;
}

export function TableRowsSkeleton({ rows = 5, columns = 5 }: TableRowsSkeletonProps) {
  return (
    <>
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <TableRow key={rowIndex}>
          {Array.from({ length: columns }).map((__, colIndex) => (
            <TableCell key={colIndex}>
              <Skeleton className={cn("h-4", colIndex === 0 ? "w-36" : "w-20")} />
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  );
}

interface TableSkeletonProps {
  title?: string;
  description?: string;
  rows?: number;
  columns?: number;
  className?: string;
}

export function TableSkeleton({
  title,
  description,
  rows = 5,
  columns = 5,
  className,
}: TableSkeletonProps) {
  return (
    <Card className={cn(className)}>
      <CardHeader>
        {title ? <CardTitle>{title}</CardTitle> : <Skeleton className="h-5 w-44" />}
        {description ? (
          <CardDescription>{description}</CardDescription>
        ) : (
          <Skeleton className="h-4 w-64" />
        )}
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-center gap-4 border-b pb-2.5">
          {Array.from({ length: columns }).map((_, index) => (
            <Skeleton key={index} className={cn("h-4", index === 0 ? "w-32" : "w-20")} />
          ))}
        </div>
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div key={rowIndex} className="flex items-center gap-4 py-1.5">
            {Array.from({ length: columns }).map((__, colIndex) => (
              <Skeleton key={colIndex} className={cn("h-4", colIndex === 0 ? "w-40" : "w-20")} />
            ))}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
