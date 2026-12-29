import { HomeZone, CareAction } from "./models";

export interface HomeCareRepository {
  listZones(): Promise<HomeZone[]>;
  listActions(): Promise<CareAction[]>;
  saveZone(value: HomeZone): Promise<HomeZone>;
  saveAction(value: CareAction): Promise<CareAction>;
  removeZone(id: string): Promise<void>;
}
