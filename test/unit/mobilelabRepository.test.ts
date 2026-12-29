import {
  DataFailure,
  FetchClient,
  MobileLabHomeCareRepository,
} from "../../src/features/homecare/data/mobilelabRepository";
import { zoneToDto, actionToDto } from "../../src/features/homecare/data/dto";
import { homeZone, careAction } from "../support/fixtures";

const response = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
describe("adaptador MobileLab", () => {
  test("lista los dos recursos declarados", async () => {
    const client = jest.fn(async (url: string) =>
      response(
        url.endsWith("home-zones")
          ? [zoneToDto(homeZone())]
          : [actionToDto(careAction())],
      ),
    ) as unknown as FetchClient;
    const repository = new MobileLabHomeCareRepository("http://local", client);
    await expect(repository.listZones()).resolves.toHaveLength(1);
    await expect(repository.listActions()).resolves.toHaveLength(1);
    expect(client).toHaveBeenCalledWith(
      "http://local/api/home-zones",
      expect.any(Object),
    );
  });
  test("guarda con PUT y elimina con id codificado", async () => {
    const client = jest.fn(async (url: string) =>
      response(
        url.includes("care-actions")
          ? actionToDto(careAction())
          : zoneToDto(homeZone()),
      ),
    ) as unknown as FetchClient;
    const repository = new MobileLabHomeCareRepository("http://local", client);
    await repository.saveZone(homeZone());
    await repository.saveAction(careAction());
    await repository.removeZone("zone 1");
    expect(client).toHaveBeenCalledWith(
      "http://local/api/home-zones/zone-1",
      expect.objectContaining({ method: "PUT" }),
    );
    expect(client).toHaveBeenCalledWith(
      "http://local/api/home-zones/zone%201",
      expect.objectContaining({ method: "DELETE" }),
    );
  });
  test("traduce errores HTTP, JSON y de red", async () => {
    const http = jest.fn(async () =>
      response({}, 503),
    ) as unknown as FetchClient;
    await expect(
      new MobileLabHomeCareRepository("http://local", http).listZones(),
    ).rejects.toEqual(new DataFailure("MobileLab respondió 503."));
    const invalid = jest.fn(async () =>
      response({ nope: true }),
    ) as unknown as FetchClient;
    await expect(
      new MobileLabHomeCareRepository("http://local", invalid).listActions(),
    ).rejects.toThrow("datos no válidos");
    const network = jest.fn(async () =>
      Promise.reject(new Error("offline")),
    ) as unknown as FetchClient;
    await expect(
      new MobileLabHomeCareRepository("http://local", network).listZones(),
    ).rejects.toThrow("conectar");
  });
});

test("cancela una petición sin respuesta al superar el plazo", async () => {
  const client: FetchClient = (_, init) =>
    new Promise<Response>((_, reject) => {
      init?.signal?.addEventListener("abort", () => reject(new Error("abort")));
    });
  await expect(
    new MobileLabHomeCareRepository("http://local", client, 10).listActions(),
  ).rejects.toThrow("tiempo de espera");
});
