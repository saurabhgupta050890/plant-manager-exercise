import type {
  ActivityLog,
  InventoryItem,
  Machine,
  MonthlyMaintenanceCost,
  Part,
  Plant,
  SafetyIncident,
} from "@/types";
import { SEED_ACTIVITIES } from "./activities";
import { SEED_INVENTORY } from "./inventory";
import { SEED_MACHINES } from "./machines";
import { SEED_MAINTENANCE_COSTS } from "./maintenanceCosts";
import { SEED_PARTS } from "./parts";
import { SEED_PLANT } from "./plant";
import { SEED_SAFETY_INCIDENTS } from "./safetyIncidents";

export interface MockDatabase {
  plant: Plant;
  machines: Machine[];
  inventory: InventoryItem[];
  parts: Part[];
  safetyIncidents: SafetyIncident[];
  maintenanceCosts: MonthlyMaintenanceCost[];
  activities: ActivityLog[];
}

function createInitialDb(): MockDatabase {
  return {
    plant: structuredClone(SEED_PLANT),
    machines: structuredClone(SEED_MACHINES),
    inventory: structuredClone(SEED_INVENTORY),
    parts: structuredClone(SEED_PARTS),
    safetyIncidents: structuredClone(SEED_SAFETY_INCIDENTS),
    maintenanceCosts: structuredClone(SEED_MAINTENANCE_COSTS),
    activities: structuredClone(SEED_ACTIVITIES),
  };
}

export const mockDb: MockDatabase = createInitialDb();

export function resetMockDb(): void {
  const fresh = createInitialDb();
  mockDb.plant = fresh.plant;
  mockDb.machines = fresh.machines;
  mockDb.inventory = fresh.inventory;
  mockDb.parts = fresh.parts;
  mockDb.safetyIncidents = fresh.safetyIncidents;
  mockDb.maintenanceCosts = fresh.maintenanceCosts;
  mockDb.activities = fresh.activities;
}
