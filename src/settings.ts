import { makeEngine, Settings } from "./model";
import { canShare, publicName } from "./privacy";
import type { Cached } from "./storage";

export type Provider = NonNullable<Settings["recognition"]>;
export type Options = Settings & {
  recognition: Provider;
  automatic: boolean;
  minutes: number;
  autoSince?: number;
};
export const defaults: Options = {
  recognition: "raycast",
  automatic: true,
  minutes: 10,
};
export const names: Record<Provider, string> = {
  raycast: "Raycast AI",
  offline: "本地词库",
  ollama: "本机 Ollama",
  custom: "自定义 AI",
};
export function readOptions(raw?: string): Options {
  if (raw === undefined) return { ...defaults };
  const v = JSON.parse(raw);
  if (
    !v ||
    !Object.hasOwn(names, v.recognition) ||
    !Number.isInteger(v.minutes) ||
    v.minutes < 1 ||
    v.minutes > 1440 ||
    typeof v.automatic !== "boolean"
  )
    throw Error("设置异常，请用 zhset 重新保存");
  const base: Options = {
    recognition: v.recognition,
    automatic: v.automatic,
    minutes: v.minutes,
  };
  if (v.recognition === "custom") {
    base.endpoint = v.endpoint;
    base.apiKey = v.apiKey;
  }
  if (v.recognition === "custom" || v.recognition === "ollama")
    base.model = v.model;
  if (
    base.automatic &&
    base.recognition !== "offline" &&
    Number.isSafeInteger(v.autoSince) &&
    v.autoSince > 0
  )
    base.autoSince = v.autoSince;
  return base;
}
export function formOptions(
  old: Options,
  data: {
    automatic: boolean;
    minutes: string;
    autoAI: boolean;
    model?: string;
    endpoint?: string;
    apiKey?: string;
    clearKey?: boolean;
  },
  now = Date.now(),
): Options {
  const minutes = data.automatic ? Number(data.minutes) : old.minutes;
  if (
    (data.automatic && !/^\d+$/.test(data.minutes.trim())) ||
    !Number.isInteger(minutes) ||
    minutes < 1 ||
    minutes > 1440
  )
    throw Error("更新时间需为 1 至 1440 的整数分钟");
  if (!Object.hasOwn(names, old.recognition)) throw Error("请选择识别服务");
  const out: Options = {
    recognition: old.recognition,
    automatic: data.automatic,
    minutes,
  };
  if (old.recognition === "custom") {
    out.endpoint = data.endpoint?.trim() || "";
    out.model = data.model?.trim() || "";
    if (!out.endpoint || !out.model) throw Error("请填写接口地址和模型名称");
    const unchanged =
      old.recognition === "custom" && old.endpoint === out.endpoint;
    if (!unchanged && old.apiKey && !data.apiKey?.trim() && !data.clearKey)
      throw Error("地址已变化，请重新输入密钥或勾选清除");
    out.apiKey = data.clearKey
      ? undefined
      : data.apiKey?.trim() || (unchanged ? old.apiKey : undefined);
    if (/[?#]/.test(out.endpoint) || /sk-[a-z0-9_-]{16,}/i.test(out.endpoint))
      throw Error("接口地址不能包含参数、片段或密钥");
    if (out.apiKey && /[\r\n]/.test(out.apiKey)) throw Error("密钥格式错误");
  } else if (old.recognition === "ollama")
    out.model = data.model?.trim() || "qwen2.5:7b";
  makeEngine(out);
  if (out.automatic && out.recognition !== "offline" && data.autoAI) {
    const same =
      out.recognition === old.recognition &&
      out.endpoint === old.endpoint &&
      out.model === old.model;
    out.autoSince = (same && old.autoSince) || now;
  }
  return out;
}
export function due(
  options: Options,
  last: number | undefined,
  now = Date.now(),
) {
  return (
    options.automatic &&
    (!last || last > now || now - last >= options.minutes * 60000)
  );
}
export function candidates(
  dir: string,
  rows: Cached[],
  since?: number,
  now = Date.now(),
) {
  const selected = rows
    .filter(
      (r) =>
        !r.source &&
        r.info.cat === "other" &&
        (since === undefined ||
          (!!since &&
            !!r.discoveredAt &&
            r.discoveredAt > since &&
            r.discoveredAt <= now &&
            (!r.retry || r.retry <= now))) &&
        canShare(dir, r),
    )
    .sort(
      (a, b) =>
        Number(!!a.retry) - Number(!!b.retry) ||
        (b.discoveredAt || 0) - (a.discoveredAt || 0),
    );
  return new Map(selected.map((r) => [r.path, publicName(r)!]));
}

export type NativeSettings = {
  recognition?: Provider;
  endpoint?: string;
  apiKey?: string;
  model?: string;
  automaticUpdates?: boolean;
  updateMinutes?: string;
  recognizeNew?: boolean;
};

// Raycast's native preferences own the service and optional secrets. The form
// remains an editor for the same values; non-empty native fields take priority.
export function nativeOptions(
  native: NativeSettings,
  old: Options,
  now = Date.now(),
): Options {
  const recognition = native.recognition || old.recognition;
  if (!Object.hasOwn(names, recognition))
    throw Error("请在 Raycast 设置中选择识别服务");
  const same = recognition === old.recognition;
  const raw = native.updateMinutes?.trim() ?? "";
  const minutes =
    /^\d+$/.test(raw) && Number(raw) >= 1 && Number(raw) <= 1440
      ? Number(raw)
      : defaults.minutes;
  const automatic = native.automaticUpdates ?? defaults.automatic;
  const out: Options = { recognition, automatic, minutes };
  if (recognition === "custom") {
    out.endpoint = native.endpoint?.trim() || (same ? old.endpoint : undefined);
    out.apiKey = native.apiKey?.trim() || (same ? old.apiKey : undefined);
  }
  if (recognition === "custom" || recognition === "ollama")
    out.model = native.model?.trim() || (same ? old.model : undefined);
  if (
    automatic &&
    recognition !== "offline" &&
    (native.recognizeNew ?? true)
  )
    out.autoSince = (same && old.autoSince) || now;
  return out;
}
