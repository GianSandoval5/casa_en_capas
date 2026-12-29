import { HomeCareStore } from "../../src/features/homecare/presentation/store";
import { MemoryRepository, homeZone, careAction } from "../support/fixtures";

describe("estado de cuidado del hogar", () => {
  test("carga, calcula avance, guarda y elimina", async () => {
    const repository = new MemoryRepository([homeZone()], [careAction()]);
    const store = new HomeCareStore(repository);
    const listener = jest.fn();
    store.subscribe(listener);
    await store.refresh();
    expect(store.progress()).toEqual({ total: 1, checked: 0, percent: 0 });
    await store.saveZone(
      homeZone({ checks: [{ ...homeZone().checks[0]!, checked: true }] }),
    );
    expect(store.progress().percent).toBe(100);
    await store.saveAction(careAction({ completed: true }));
    expect(store.actions[0]?.completed).toBe(true);
    await store.removeZone("zone-1");
    expect(store.zones).toHaveLength(0);
    expect(listener).toHaveBeenCalled();
  });
  test("conserva datos previos y expone errores", async () => {
    const repository = new MemoryRepository([homeZone()], []);
    const store = new HomeCareStore(repository);
    await store.refresh();
    repository.failure = new Error("Servicio detenido");
    await store.refresh();
    expect(store.error).toBe("Servicio detenido");
    expect(store.zones).toHaveLength(1);
    expect(store.loading).toBe(false);
  });
});
