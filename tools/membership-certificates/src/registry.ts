import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import type { ToolPaths } from "./paths.js";
import { SERIAL_PREFIX, type Registry, type RegistryStore, type Tier } from "./types.js";

export function formatSerial(year: number, sequence: number): string {
  if (!Number.isInteger(year) || year < 2027 || year > 9999) {
    throw new Error(`Invalid certificate year: ${year}`);
  }
  if (!Number.isInteger(sequence) || sequence < 1 || sequence > 9999) {
    throw new Error(`Certificate sequence out of range: ${sequence}`);
  }
  return `${SERIAL_PREFIX}-${year}-${String(sequence).padStart(4, "0")}`;
}

export function loadRegistryStore(paths: ToolPaths): RegistryStore {
  if (!existsSync(paths.registryFile)) {
    return { years: {} };
  }

  const parsed = JSON.parse(readFileSync(paths.registryFile, "utf8")) as
    | RegistryStore
    | Registry;

  if (parsed && typeof parsed === "object" && "years" in parsed && parsed.years) {
    return { years: { ...parsed.years } };
  }

  // Migrate the original single-year registry shape without dropping its records.
  if (parsed && typeof parsed === "object" && "year" in parsed && typeof parsed.year === "number") {
    return {
      years: {
        [String(parsed.year)]: {
          next: parsed.next ?? 1,
          issued: parsed.issued ?? [],
        },
      },
    };
  }

  return { years: {} };
}

export function loadRegistry(paths: ToolPaths, year: number): Registry {
  const store = loadRegistryStore(paths);
  const slice = store.years[String(year)];
  if (!slice) {
    return { year, next: 1, issued: [] };
  }
  return {
    year,
    next: slice.next ?? 1,
    issued: [...(slice.issued ?? [])],
  };
}

export function allocateSerial(paths: ToolPaths, year: number): { serial: string; registry: Registry } {
  mkdirSync(paths.stateDir, { recursive: true, mode: 0o700 });
  const registry = loadRegistry(paths, year);
  const serial = formatSerial(year, registry.next);
  registry.next += 1;
  return { serial, registry };
}

export function saveRegistry(paths: ToolPaths, registry: Registry): void {
  mkdirSync(paths.stateDir, { recursive: true, mode: 0o700 });
  const store = loadRegistryStore(paths);
  store.years[String(registry.year)] = {
    next: registry.next,
    issued: registry.issued,
  };
  writeFileSync(paths.registryFile, `${JSON.stringify(store, null, 2)}\n`, "utf8");
}

export function recordIssuance(
  registry: Registry,
  entry: { serial: string; issuedAt: string; tier: Tier; fingerprint: string },
): void {
  registry.issued.push(entry);
}
