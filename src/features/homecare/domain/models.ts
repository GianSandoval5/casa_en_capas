export type ZoneKind =
  "kitchen" | "bedroom" | "living" | "bathroom" | "office" | "exterior";
export type ZoneStatus = "observed" | "planned" | "resolved";
export type ActionPhase = "inspect" | "repair" | "verify";

export interface LayerCheck {
  id: string;
  name: string;
  checked: boolean;
  urgent: boolean;
}

export interface HomeZone {
  id: string;
  label: string;
  zoneKind: ZoneKind;
  status: ZoneStatus;
  destination: string;
  createdAt: string;
  checks: LayerCheck[];
}

export interface CareAction {
  id: string;
  title: string;
  phase: ActionPhase;
  dueDate: string;
  completed: boolean;
  note: string;
}

export function validateZone(value: HomeZone): HomeZone {
  if (
    !value.id.trim() ||
    !["observed", "planned", "resolved"].includes(value.status) ||
    ![
      "kitchen",
      "bedroom",
      "living",
      "bathroom",
      "office",
      "exterior",
    ].includes(value.zoneKind) ||
    typeof value.destination !== "string" ||
    !Array.isArray(value.checks) ||
    value.label.trim().length < 2 ||
    value.label.length > 60 ||
    value.destination.length > 100
  ) {
    throw new Error("Zona inválida");
  }
  if (Number.isNaN(Date.parse(value.createdAt))) {
    throw new Error("Fecha inválida");
  }
  const ids = new Set<string>();
  value.checks.forEach((check) => {
    if (
      !check.id.trim() ||
      typeof check.checked !== "boolean" ||
      typeof check.urgent !== "boolean" ||
      check.name.trim().length < 2 ||
      check.name.length > 80 ||
      ids.has(check.id)
    ) {
      throw new Error("Revisión inválida");
    }
    ids.add(check.id);
  });
  if (
    value.status !== "observed" &&
    (!value.checks.length || value.checks.some((c) => !c.checked))
  )
    throw new Error("Quedan capas sin revisar");
  return value;
}

export function validateAction(value: CareAction): CareAction {
  if (
    !value.id.trim() ||
    !["inspect", "repair", "verify"].includes(value.phase) ||
    typeof value.completed !== "boolean" ||
    typeof value.note !== "string" ||
    value.title.trim().length < 3 ||
    value.title.length > 100 ||
    value.note.length > 240
  ) {
    throw new Error("Acción inválida");
  }
  if (Number.isNaN(Date.parse(value.dueDate))) {
    throw new Error("Fecha inválida");
  }
  return value;
}

export function addCheck(zone: HomeZone, check: LayerCheck): HomeZone {
  if (zone.status !== "observed") {
    throw new Error("La zona ya pasó a planificación");
  }
  if (
    zone.checks.some(
      (current) =>
        current.name.trim().toLowerCase() === check.name.trim().toLowerCase(),
    )
  ) {
    throw new Error("Esa capa ya fue revisada");
  }
  return validateZone({ ...zone, checks: [...zone.checks, check] });
}

export function toggleCheck(zone: HomeZone, checkId: string): HomeZone {
  if (zone.status !== "observed") throw new Error("Revisión cerrada");
  if (!zone.checks.some((check) => check.id === checkId)) {
    throw new Error("La revisión ya no existe");
  }
  return validateZone({
    ...zone,
    checks: zone.checks.map((check) =>
      check.id === checkId ? { ...check, checked: !check.checked } : check,
    ),
  });
}

export function planZone(zone: HomeZone): HomeZone {
  if (zone.status !== "observed") throw new Error("La zona ya fue planificada");
  if (zone.checks.length === 0) {
    throw new Error("Añade al menos una capa para revisar");
  }
  if (zone.checks.some((check) => !check.checked)) {
    throw new Error("Completa todas las revisiones antes de planificar");
  }
  return validateZone({ ...zone, status: "planned" });
}

export function resolveZone(zone: HomeZone): HomeZone {
  if (zone.status !== "planned") {
    throw new Error("La zona debe estar planificada");
  }
  return validateZone({ ...zone, status: "resolved" });
}

export function toggleAction(action: CareAction): CareAction {
  return validateAction({ ...action, completed: !action.completed });
}

export const zoneKindLabel = (value: ZoneKind) =>
  ({
    kitchen: "Cocina",
    bedroom: "Dormitorio",
    living: "Sala",
    bathroom: "Baño",
    office: "Estudio",
    exterior: "Exterior",
  })[value];
export const statusLabel = (value: ZoneStatus) =>
  ({ observed: "Observada", planned: "Planificada", resolved: "Resuelta" })[
    value
  ];
export const phaseLabel = (value: ActionPhase) =>
  ({ inspect: "Inspeccionar", repair: "Intervenir", verify: "Verificar" })[
    value
  ];
