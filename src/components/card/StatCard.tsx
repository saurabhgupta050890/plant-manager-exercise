import type { ComponentType, ReactNode } from "react";
import {
  Card,
  CardAction,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: ReactNode;
  description?: ReactNode;
  icon?: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  footer?: ReactNode;
  className?: string;
}

export function StatCard({
  title,
  value,
  description,
  icon: Icon,
  footer,
  className,
}: StatCardProps) {
  return (
    <Card className={cn(className)}>
      <CardHeader>
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        {Icon ? (
          <CardAction>
            <Icon className="size-4 text-muted-foreground" aria-hidden={true} />
          </CardAction>
        ) : null}
      </CardHeader>
      <CardContent className="flex flex-col gap-1">
        <div className="text-2xl font-semibold tracking-tight tabular-nums">{value}</div>
        {description ? <p className="text-xs text-muted-foreground">{description}</p> : null}
      </CardContent>
      {footer ? <CardFooter className="flex flex-wrap gap-1.5">{footer}</CardFooter> : null}
    </Card>
  );
}
