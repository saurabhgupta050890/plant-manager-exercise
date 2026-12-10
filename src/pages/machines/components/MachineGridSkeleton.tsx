import { CardSkeleton } from "@/components/skeleton/CardSkeleton";
import { DEFAULT_MACHINES_PAGE_SIZE } from "../constants";

interface MachineGridSkeletonProps {
  count?: number;
}

export function MachineGridSkeleton({
  count = DEFAULT_MACHINES_PAGE_SIZE,
}: MachineGridSkeletonProps) {
  return (
    <div
      aria-label="Loading machines"
      className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
    >
      {Array.from({ length: count }).map((_, index) => (
        <CardSkeleton key={index} />
      ))}
    </div>
  );
}
