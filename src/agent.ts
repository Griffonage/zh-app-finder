import { randomUUID } from "node:crypto";
import {
  existsSync,
  readFileSync,
  writeFileSync,
  renameSync,
  unlinkSync,
} from "node:fs";
import { join } from "node:path";
import { categories, Info } from "./catalog";
import { parseReply } from "./model";
import { canShare, hash, publicName } from "./privacy";
import type { App } from "./scan";
import { discoverLocal } from "./mac-apps";
import { Cached, load, synchronize } from "./storage";

const leaseFile = "zhup-pending.json";
const recent = (r: Cached) =>
  !!r.discoveredAt &&
  r.discoveredAt <= Date.now() &&
  Date.now() - r.discoveredAt < 7 * 86400000;
const fingerprint = (row: Cached) =>
  hash(JSON.stringify([row.path, row.bundleId, publicName(row)]));
const eligible = (dir: string, r: Cached) =>
  !r.source && r.info.cat === "other" && canShare(dir, r);
type Ticket = { batch: string; expires: number; ids: string[] };
type Params = {
  dir: string;
  mode: string;
  input?: string;
  discover?: () => Promise<App[]>;
};

export async function runAgent({ dir, mode, input, discover }: Params) {
  if (!["sync", "new", "unknown", "apply"].includes(mode))
    throw Error("invalid mode");
  let result: object | undefined;
  const ticketPath = join(dir, leaseFile);
  const response = await synchronize({
    dir,
    // Keep apps registered outside the standard directories. Re-check on disk
    // under the same lock that protects Raycast's cache.
    discover: discover ?? (async () => discoverLocal(load(dir).rows)),
    apply(rows) {
      if (mode === "apply") {
        if (!input || input.length > 32000 || !existsSync(ticketPath))
          throw Error("no batch");
        const active: Ticket = JSON.parse(readFileSync(ticketPath, "utf8"));
        const data = JSON.parse(input);
        if (
          !data ||
          data.batch !== active.batch ||
          !(active.expires > Date.now()) ||
          !Array.isArray(data.items) ||
          !data.items.length ||
          data.items.length > 8
        )
          throw Error("invalid batch");
        const updates = parseReply(
          JSON.stringify(data.items),
          active.ids.length,
        );
        if (updates.size !== data.items.length) throw Error("invalid metadata");
        const targets: Array<[Cached, Info]> = [];
        for (const [id, info] of updates) {
          const r = rows.find((row) => fingerprint(row) === active.ids[id]);
          if (!r || !eligible(dir, r)) throw Error("index changed");
          targets.push([r, info]);
        }
        for (const [r, info] of targets) {
          r.info = info;
          r.source = "用户授权的 AI 助手";
          delete r.retry;
        }
        unlinkSync(ticketPath);
        result = { updated: targets.length };
        return;
      }
      const pending = rows.filter((r) => eligible(dir, r));
      const added = pending.filter(recent);
      if (mode === "sync") {
        result = {
          indexed: rows.length,
          newUnknown: added.length,
          unknown: pending.length,
        };
        return;
      }
      const selected = (mode === "new" ? added : pending)
        .sort((a, b) => (b.discoveredAt || 0) - (a.discoveredAt || 0))
        .slice(0, 8);
      if (!selected.length) {
        result = { apps: [] };
        return;
      }
      const batch = randomUUID();
      const ticket: Ticket = {
        batch,
        expires: Date.now() + 15 * 60000,
        ids: selected.map(fingerprint),
      };
      const tmp = ticketPath + "." + randomUUID();
      writeFileSync(tmp, JSON.stringify(ticket), { flag: "wx", mode: 0o600 });
      renameSync(tmp, ticketPath);
      result = {
        batch,
        apps: selected.map((r, id) => ({ id, name: publicName(r) })),
        categories,
      };
    },
  });
  if (response.busy) throw Error("busy");
  return result;
}
