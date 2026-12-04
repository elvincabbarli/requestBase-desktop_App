/// <reference types="vite/client" />
declare module "*.css";

type RoutecraftBridge = {
  loadSecrets: () => Promise<Record<string, string>>;
  saveSecrets: (secrets: Record<string, string>) => Promise<void>;
};

declare global {
  interface Window {
    routecraft?: RoutecraftBridge;
  }
}

export {};
