import {
  addCheck,
  resolveZone,
  planZone,
  toggleCheck,
  toggleAction,
  validateZone,
  validateAction,
} from "../../src/features/homecare/domain/models";
import { homeZone, careAction } from "../support/fixtures";

describe("reglas de cuidado del hogar", () => {
  test("valida campos, fechas e identificadores", () => {
    expect(() => validateZone(homeZone({ label: " " }))).toThrow(
      "Zona inválida",
    );
    expect(() => validateAction(careAction({ dueDate: "mañana" }))).toThrow(
      "Fecha",
    );
    const zone = homeZone();
    expect(() => addCheck(zone, zone.checks[0]!)).toThrow(
      "Esa capa ya fue revisada",
    );
  });
  test("solo planifica cuando toda capa fue revisada", () => {
    expect(() => planZone(homeZone())).toThrow("Completa todas");
    const checked = toggleCheck(homeZone(), "item-1");
    expect(planZone(checked).status).toBe("planned");
    expect(() => planZone(homeZone({ checks: [] }))).toThrow("al menos");
  });
  test("resuelve únicamente una zona planificada", () => {
    expect(() => resolveZone(homeZone())).toThrow("planificada");
    expect(() => resolveZone(homeZone({ status: "planned" }))).toThrow(
      "sin revisar",
    );
    const planned = planZone(toggleCheck(homeZone(), "item-1"));
    expect(() => toggleCheck(planned, "item-1")).toThrow("cerrada");
    expect(resolveZone(planned).status).toBe("resolved");
    expect(() =>
      addCheck(homeZone({ status: "planned" }), {
        id: "new",
        name: "Libro",
        checked: false,
        urgent: false,
      }),
    ).toThrow("ya pasó a planificación");
  });
  test("alterna revisiones y acciones existentes", () => {
    expect(toggleCheck(homeZone(), "item-1").checks[0]?.checked).toBe(true);
    expect(() => toggleCheck(homeZone(), "missing")).toThrow("no existe");
    expect(toggleAction(careAction()).completed).toBe(true);
  });
});
