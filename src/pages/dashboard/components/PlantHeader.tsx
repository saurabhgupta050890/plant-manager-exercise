import { FactoryIcon, MapPinIcon, UserIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatEnumLabel } from "@/lib/format";
import type { Plant, PlantStatus } from "@/types";

const PLANT_STATUS_BADGE_VARIANT: Record<PlantStatus, "secondary" | "outline" | "destructive"> = {
  operational: "secondary",
  maintenance: "outline",
  offline: "destructive",
};

interface PlantHeaderProps {
  plant: Plant;
}

export function PlantHeader({ plant }: PlantHeaderProps) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-2xl font-semibold tracking-tight">{plant.name}</h1>
          <Badge variant={PLANT_STATUS_BADGE_VARIANT[plant.status]}>
            {formatEnumLabel(plant.status)}
          </Badge>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <FactoryIcon className="size-3.5" aria-hidden={true} />
            {plant.code}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPinIcon className="size-3.5" aria-hidden={true} />
            {plant.location}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <UserIcon className="size-3.5" aria-hidden={true} />
            Plant Manager: {plant.manager}
          </span>
        </div>
      </div>
    </div>
  );
}

export function PlantHeaderFallback() {
  return (
    <div className="flex flex-col gap-1">
      <h1 className="text-2xl font-semibold tracking-tight">Plant Dashboard</h1>
      <p className="text-sm text-muted-foreground">
        Live plant operations, equipment health, maintenance spend, and activity feed.
      </p>
    </div>
  );
}
