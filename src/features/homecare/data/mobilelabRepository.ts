import { HomeCareRepository } from "../domain/repository";
import { HomeZone, CareAction } from "../domain/models";
import {
  zoneFromDto,
  zoneToDto,
  HomeZoneDto,
  CareActionDto,
  actionFromDto,
  actionToDto,
} from "./dto";

export class DataFailure extends Error {}
export type FetchClient = typeof fetch;

export class MobileLabHomeCareRepository implements HomeCareRepository {
  constructor(
    private readonly baseUrl: string,
    private readonly client: FetchClient = fetch,
    private readonly timeoutMs = 5000,
  ) {}

  private uri(resource: "home-zones" | "care-actions", id?: string) {
    return `${this.baseUrl}/api/${resource}${id ? `/${encodeURIComponent(id)}` : ""}`;
  }

  private async send(url: string, init?: RequestInit): Promise<Response> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const response = await this.client(url, {
        ...init,
        signal: controller.signal,
      });
      if (!response.ok)
        throw new DataFailure(`MobileLab respondió ${response.status}.`);
      return response;
    } catch (error) {
      if (controller.signal.aborted)
        throw new DataFailure("Se agotó el tiempo de espera de MobileLab.");
      if (error instanceof DataFailure) throw error;
      throw new DataFailure("No se pudo conectar con MobileLab.");
    } finally {
      clearTimeout(timer);
    }
  }

  private async list<T>(
    resource: "home-zones" | "care-actions",
    convert: (raw: unknown) => T,
  ): Promise<T[]> {
    try {
      const raw = await (await this.send(this.uri(resource))).json();
      if (!Array.isArray(raw)) throw new Error();
      return (raw as unknown[]).map(convert);
    } catch (error) {
      if (error instanceof DataFailure) throw error;
      throw new DataFailure("MobileLab devolvió datos no válidos.");
    }
  }

  listZones() {
    return this.list("home-zones", (raw) => zoneFromDto(raw as HomeZoneDto));
  }
  listActions() {
    return this.list("care-actions", (raw) =>
      actionFromDto(raw as CareActionDto),
    );
  }

  private async save<T>(
    resource: "home-zones" | "care-actions",
    id: string,
    body: unknown,
    convert: (raw: unknown) => T,
  ): Promise<T> {
    const response = await this.send(this.uri(resource, id), {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    try {
      return convert(await response.json());
    } catch {
      throw new DataFailure("MobileLab no confirmó el cambio.");
    }
  }

  saveZone(value: HomeZone) {
    return this.save("home-zones", value.id, zoneToDto(value), (raw) =>
      zoneFromDto(raw as HomeZoneDto),
    );
  }
  saveAction(value: CareAction) {
    return this.save("care-actions", value.id, actionToDto(value), (raw) =>
      actionFromDto(raw as CareActionDto),
    );
  }
  async removeZone(id: string) {
    await this.send(this.uri("home-zones", id), { method: "DELETE" });
  }
}
