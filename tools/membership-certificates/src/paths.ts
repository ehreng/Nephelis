import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));

export const TOOL_ROOT = path.resolve(here, "..");

export type ToolPaths = {
  root: string;
  keysDir: string;
  issuedDir: string;
  stateDir: string;
  registryFile: string;
  mldsaSecret: string;
  mldsaPublic: string;
  ed25519Secret: string;
  ed25519Public: string;
};

export function resolvePaths(root: string = TOOL_ROOT): ToolPaths {
  const keysDir = path.join(root, "keys");
  const issuedDir = path.join(root, "issued");
  const stateDir = path.join(root, "state");
  return {
    root,
    keysDir,
    issuedDir,
    stateDir,
    registryFile: path.join(stateDir, "registry.json"),
    mldsaSecret: path.join(keysDir, "ml-dsa-65.secret.key"),
    mldsaPublic: path.join(keysDir, "ml-dsa-65.public.key"),
    ed25519Secret: path.join(keysDir, "ed25519.secret.key"),
    ed25519Public: path.join(keysDir, "ed25519.public.key"),
  };
}
