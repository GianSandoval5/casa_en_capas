import {
  HomeZone,
  CareAction,
} from "../../src/features/homecare/domain/models";
import { HomeCareRepository } from "../../src/features/homecare/domain/repository";

export const homeZone = (overrides: Partial<HomeZone> = {}): HomeZone => ({
  id: "zone-1",
  label: "Cocina principal",
  zoneKind: "kitchen",
  status: "observed",
  destination: "Ventana y grifería",
  createdAt: "2026-12-12T10:00:00.000Z",
  checks: [
    { id: "item-1", name: "Sellos de ventana", checked: false, urgent: true },
  ],
  ...overrides,
});
export const careAction = (
  overrides: Partial<CareAction> = {},
): CareAction => ({
  id: "action-1",
  title: "Inspeccionar humedad de muestra",
  phase: "inspect",
  dueDate: "2026-12-13T10:00:00.000Z",
  completed: false,
  note: "Dato sintético",
  ...overrides,
});

export class MemoryRepository implements HomeCareRepository {
  failure?: Error;
  constructor(
    public zones: HomeZone[] = [],
    public actions: CareAction[] = [],
  ) {}
  async listZones() {
    if (this.failure) throw this.failure;
    return [...this.zones];
  }
  async listActions() {
    if (this.failure) throw this.failure;
    return [...this.actions];
  }
  async saveZone(value: HomeZone) {
    if (this.failure) throw this.failure;
    this.zones = [...this.zones.filter((item) => item.id !== value.id), value];
    return value;
  }
  async saveAction(value: CareAction) {
    if (this.failure) throw this.failure;
    this.actions = [
      ...this.actions.filter((item) => item.id !== value.id),
      value,
    ];
    return value;
  }
  async removeZone(id: string) {
    if (this.failure) throw this.failure;
    this.zones = this.zones.filter((item) => item.id !== id);
  }
}
