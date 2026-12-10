import { deepEqual } from "@tanstack/react-router";
import { CalendarIcon, MapPinIcon, ThermometerIcon, UserIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { formatShortDate } from "@/lib/format";
import type { Machine } from "@/types";
import { useMachineDetailsActions } from "../hooks";
import { MachineStatusBadge } from "./MachineStatusBadge";
import { memo, type ReactNode } from "react";

interface MachineCardProps {
  machine: Machine;
  onPrefetch?: (machineId: string) => void;
}

function MachineCardInner({ machine, onPrefetch }: MachineCardProps) {
  const { openMachineDetails } = useMachineDetailsActions();

  const handlePrefetch = () => {
    onPrefetch?.(machine.id);
  };

  return (
    <Card className="h-full justify-between" onMouseEnter={handlePrefetch} onFocus={handlePrefetch}>
      <CardHeader>
        <CardTitle className="line-clamp-1">{machine.name}</CardTitle>
        <CardDescription>
          {machine.code} · {machine.category}
        </CardDescription>
        <CardAction>
          <MachineStatusBadge status={machine.status} />
        </CardAction>
      </CardHeader>

      <CardContent className="flex flex-col gap-3">
        <div className="flex flex-col gap-2.5">
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Uptime</span>
              <span className="font-medium tabular-nums">{machine.uptimePercent}%</span>
            </div>
            <Progress value={machine.uptimePercent} aria-label={`${machine.name} uptime`} />
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Utilization</span>
              <span className="font-medium tabular-nums">{machine.utilizationPercent}%</span>
            </div>
            <Progress
              value={machine.utilizationPercent}
              aria-label={`${machine.name} utilization`}
            />
          </div>
        </div>

        <Separator />

        <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 truncate">
            <ThermometerIcon className="size-3.5 shrink-0" aria-hidden={true} />
            <span className="tabular-nums">{machine.temperatureC}°C</span>
          </span>
          <span className="inline-flex items-center gap-1.5 truncate">
            <UserIcon className="size-3.5 shrink-0" aria-hidden={true} />
            <span className="truncate">{machine.operator}</span>
          </span>
          <span className="col-span-2 inline-flex items-center gap-1.5 truncate">
            <MapPinIcon className="size-3.5 shrink-0" aria-hidden={true} />
            <span className="truncate">{machine.location}</span>
          </span>
        </div>

        <p className="line-clamp-2 text-xs text-muted-foreground">{machine.notes}</p>
      </CardContent>

      <CardFooter className="justify-between gap-2 border-t pt-3">
        <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
          <CalendarIcon className="size-3.5 shrink-0" aria-hidden={true} />
          <span>PM: {formatShortDate(machine.nextMaintenanceDate)}</span>
        </span>
        <Button variant="outline" size="sm" onClick={() => openMachineDetails(machine.id)}>
          View details
        </Button>
      </CardFooter>
    </Card>
  );
}

export const MachineCard = memo(MachineCardInner, (prev, next) =>
  deepEqual(prev.machine, next.machine),
) as (props: MachineCardProps) => ReactNode;
