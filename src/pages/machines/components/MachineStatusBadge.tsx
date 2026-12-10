import { Badge } from "@/components/ui/badge";
import { formatEnumLabel } from "@/lib/format";
import type { MachineStatus } from "@/types";
import { MACHINE_STATUS_BADGE_VARIANT } from "../constants";

interface MachineStatusBadgeProps {
  status: MachineStatus;
}

export function MachineStatusBadge({ status }: MachineStatusBadgeProps) {
  return <Badge variant={MACHINE_STATUS_BADGE_VARIANT[status]}>{formatEnumLabel(status)}</Badge>;
}
