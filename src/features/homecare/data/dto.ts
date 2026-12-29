import {
  HomeZone,
  CareAction,
  validateZone,
  validateAction,
} from "../domain/models";

export type HomeZoneDto = HomeZone;
export type CareActionDto = CareAction;
export const zoneFromDto = (raw: HomeZoneDto): HomeZone =>
  validateZone({ ...raw, checks: raw.checks ?? [] });
export const zoneToDto = (value: HomeZone): HomeZoneDto => ({
  ...validateZone(value),
});
export const actionFromDto = (raw: CareActionDto): CareAction =>
  validateAction({ ...raw, note: raw.note ?? "" });
export const actionToDto = (value: CareAction): CareActionDto => ({
  ...validateAction(value),
});
