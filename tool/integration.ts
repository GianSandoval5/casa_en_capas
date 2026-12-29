import { MobileLabHomeCareRepository } from "../src/features/homecare/data/mobilelabRepository";
import { HomeZone, CareAction } from "../src/features/homecare/domain/models";

async function main() {
  const baseUrl = process.argv[2];
  const phase = process.argv[3];
  if (!baseUrl || !phase)
    throw new Error("Uso: integration <url> <write|verify>");
  const repository = new MobileLabHomeCareRepository(baseUrl);
  const zone: HomeZone = {
    id: "integration-zone-persistence",
    label: "Zona de persistencia",
    zoneKind: "exterior",
    status: "observed",
    destination: "Superficie de prueba",
    createdAt: "2026-12-12T00:00:00.000Z",
    checks: [],
  };
  const action: CareAction = {
    id: "integration-action-persistence",
    title: "Comprobar reinicio",
    phase: "inspect",
    dueDate: "2026-12-13T00:00:00.000Z",
    completed: false,
    note: "Dato sintético aislado",
  };
  if (phase === "write") {
    await repository.saveZone(zone);
    await repository.saveAction(action);
    await repository.saveZone({ ...zone, destination: "Ventana actualizada" });
    await repository.saveAction({ ...action, completed: true });
    if (!(await repository.listZones()).some((item) => item.id === zone.id))
      throw new Error("CRUD de zonas no confirmó escritura");
    if (!(await repository.listActions()).some((item) => item.id === action.id))
      throw new Error("CRUD de acciones no confirmó escritura");
    return;
  }
  if (
    !(await repository.listZones()).some(
      (item) =>
        item.id === zone.id && item.destination === "Ventana actualizada",
    ) ||
    !(await repository.listActions()).some(
      (item) => item.id === action.id && item.completed,
    )
  )
    throw new Error("Los datos no persistieron tras reiniciar");
  await repository.removeZone(zone.id);
  if ((await repository.listZones()).some((item) => item.id === zone.id))
    throw new Error("DELETE no retiró la zona");
}
void main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
