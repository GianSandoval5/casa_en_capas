import { HomeZone, CareAction } from "../domain/models";
import { HomeCareRepository } from "../domain/repository";

type Listener = () => void;
export class HomeCareStore {
  zones: HomeZone[] = [];
  actions: CareAction[] = [];
  loading = false;
  error?: string;
  private listeners = new Set<Listener>();
  constructor(private readonly repository: HomeCareRepository) {}
  subscribe(listener: Listener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
  private emit() {
    this.listeners.forEach((listener) => listener());
  }
  zoneById(id: string) {
    return this.zones.find((zone) => zone.id === id);
  }
  progress() {
    const total = this.zones.reduce((sum, zone) => sum + zone.checks.length, 0);
    const checked = this.zones.reduce(
      (sum, zone) => sum + zone.checks.filter((item) => item.checked).length,
      0,
    );
    return {
      total,
      checked,
      percent: total === 0 ? 0 : Math.round((checked / total) * 100),
    };
  }
  async refresh() {
    await this.run(async () => {
      [this.zones, this.actions] = await Promise.all([
        this.repository.listZones(),
        this.repository.listActions(),
      ]);
    });
  }
  async saveZone(value: HomeZone) {
    let ok = false;
    await this.run(async () => {
      const saved = await this.repository.saveZone(value);
      this.zones = [
        ...this.zones.filter((zone) => zone.id !== saved.id),
        saved,
      ];
      ok = true;
    });
    return ok;
  }
  async saveAction(value: CareAction) {
    let ok = false;
    await this.run(async () => {
      const saved = await this.repository.saveAction(value);
      this.actions = [
        ...this.actions.filter((action) => action.id !== saved.id),
        saved,
      ];
      ok = true;
    });
    return ok;
  }
  async removeZone(id: string) {
    let ok = false;
    await this.run(async () => {
      await this.repository.removeZone(id);
      this.zones = this.zones.filter((zone) => zone.id !== id);
      ok = true;
    });
    return ok;
  }
  private async run(operation: () => Promise<void>) {
    if (this.loading) return;
    this.loading = true;
    this.error = undefined;
    this.emit();
    try {
      await operation();
    } catch (error) {
      this.error = error instanceof Error ? error.message : "Error inesperado";
    } finally {
      this.loading = false;
      this.emit();
    }
  }
}
