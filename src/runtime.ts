import {
  AI,
  environment,
  getApplications,
  getPreferenceValues,
} from "@raycast/api";
import { makeEngine, Settings } from "./model";
import { scan } from "./scan";
import { load, synchronize } from "./storage";

export function configuration() {
  const settings = getPreferenceValues<Settings>();
  try {
    const engine = makeEngine(
      settings,
      settings.recognition === "raycast" && environment.canAccess(AI)
        ? {
            name: "Raycast AI",
            ask: (p, signal) => AI.ask(p, { creativity: "low", signal }),
          }
        : undefined,
    );
    return {
      engine,
      label: engine ? "仅手动识别 · " + engine.name : "本地索引",
      warning:
        settings.recognition === "raycast" && !engine
          ? "Raycast AI 不可用，当前仅离线"
          : undefined,
    };
  } catch (error) {
    return {
      engine: undefined,
      label: "本地索引",
      warning: (error as Error).message,
    };
  }
}
export function refresh(
  options: Omit<Parameters<typeof synchronize>[0], "dir" | "discover"> = {},
) {
  return synchronize({
    ...options,
    dir: environment.supportPath,
    discover: async () => {
      const registered = await getApplications().catch(() => []);
      return scan([...load(environment.supportPath).rows, ...registered]);
    },
  });
}
