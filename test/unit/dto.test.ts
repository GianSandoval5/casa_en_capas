import {
  zoneFromDto,
  zoneToDto,
  actionFromDto,
  actionToDto,
} from "../../src/features/homecare/data/dto";
import { homeZone, careAction } from "../support/fixtures";

test("serializa zonas y acciones sin perder información", () => {
  expect(zoneFromDto(zoneToDto(homeZone()))).toEqual(homeZone());
  expect(actionFromDto(actionToDto(careAction()))).toEqual(careAction());
});

test("normaliza colecciones y notas ausentes", () => {
  const zone = zoneToDto(homeZone()) as unknown as Record<string, unknown>;
  delete zone.checks;
  const action = actionToDto(careAction()) as unknown as Record<
    string,
    unknown
  >;
  delete action.note;
  expect(zoneFromDto(zone as never).checks).toEqual([]);
  expect(actionFromDto(action as never).note).toBe("");
});

test("rechaza estados, fases y tipos desconocidos en la respuesta", () => {
  expect(() =>
    zoneFromDto({ ...homeZone(), status: "extra" } as never),
  ).toThrow();
  expect(() =>
    actionFromDto({ ...careAction(), phase: "extra" } as never),
  ).toThrow();
  expect(() =>
    actionFromDto({ ...careAction(), completed: "false" } as never),
  ).toThrow();
});
