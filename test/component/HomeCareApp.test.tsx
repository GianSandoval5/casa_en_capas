import React from "react";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { HomeCareApp } from "../../src/features/homecare/presentation/HomeCareApp";
import { HomeCareStore } from "../../src/features/homecare/presentation/store";
import { MemoryRepository, homeZone } from "../support/fixtures";

test("muestra estado vacío y valida el formulario crítico", async () => {
  const store = new HomeCareStore(new MemoryRepository());
  const screen = render(<HomeCareApp store={store} endpoint="http://local" />);
  await waitFor(() => expect(screen.getByText("0% revisado")).toBeTruthy());
  fireEvent.press(screen.getByText("＋ Registrar una zona"));
  fireEvent.press(screen.getByTestId("save-zone"));
  expect(screen.getByText("Pon una etiqueta reconocible")).toBeTruthy();
  fireEvent.changeText(screen.getByLabelText("Etiqueta"), "Estudio norte");
  fireEvent.press(screen.getByTestId("save-zone"));
  await waitFor(() => expect(store.zones[0]?.label).toBe("Estudio norte"));
});

test("mantiene la urgencia tras planificar y la retira al resolver", async () => {
  const store = new HomeCareStore(new MemoryRepository([homeZone()]));
  const ui = render(<HomeCareApp store={store} endpoint="http://local" />);
  fireEvent.press(await ui.findByText("Mapa de zonas"));
  fireEvent.press(ui.getByText("Cocina principal"));
  fireEvent.press(ui.getByText("Sellos de ventana"));
  await waitFor(() => expect(store.progress().percent).toBe(100));
  fireEvent.press(ui.getByText("Planificar zona"));
  await ui.findByText("Planificada");
  expect(ui.getByRole("checkbox").props.accessibilityState.disabled).toBe(true);
  fireEvent.press(ui.getByLabelText("Volver"));
  fireEvent.press(ui.getByLabelText("Volver"));
  fireEvent.press(ui.getByText("Resumen"));
  expect(ui.getByText("URGENTE · Cocina principal")).toBeTruthy();
  fireEvent.press(ui.getByLabelText("Volver"));
  fireEvent.press(ui.getByText("Mapa de zonas"));
  fireEvent.press(ui.getByText("Cocina principal"));
  fireEvent.press(ui.getByText("Marcar como resuelta"));
  await ui.findByText("Resuelta");
  fireEvent.press(ui.getByLabelText("Volver"));
  fireEvent.press(ui.getByLabelText("Volver"));
  fireEvent.press(ui.getByText("Resumen"));
  expect(ui.queryByText("URGENTE · Cocina principal")).toBeNull();
  expect(ui.getByText("1/1")).toBeTruthy();
});

test("conserva la acción si falla el guardado, permite reintentar y completarla", async () => {
  const repo = new MemoryRepository();
  const store = new HomeCareStore(repo);
  const ui = render(<HomeCareApp store={store} endpoint="http://local" />);
  fireEvent.press(await ui.findByText("Plan de cuidado"));
  fireEvent.changeText(ui.getByLabelText("Nueva acción"), "Revisar zócalo");
  repo.failure = new Error("Sin servicio");
  fireEvent.press(ui.getByText("Añadir acción"));
  await ui.findByText(/Sin servicio/);
  expect(ui.getByDisplayValue("Revisar zócalo")).toBeTruthy();
  repo.failure = undefined;
  fireEvent.press(ui.getByText("Añadir acción"));
  fireEvent.press(await ui.findByText("Revisar zócalo"));
  await waitFor(() => expect(repo.actions[0]?.completed).toBe(true));
});
