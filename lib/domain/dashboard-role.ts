import type { Role } from "../roles";

type FarmRole = Exclude<Role, "reseller">;

export const dashboardSections = {
  administrator: ["health", "production", "population", "cash"],
  abk: ["production", "health", "population"],
  pemilik: ["production", "population", "cash", "health"],
} as const satisfies Record<FarmRole, readonly string[]>;
