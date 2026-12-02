/**
 * Lou's basic-strategy JSON (copied verbatim into ../data/) parsed, validated and
 * compiled into flat Int8Array lookups, with the rules.md §5 transforms applied.
 */
import type { RuleSet } from "@/engine/types";
import h17Json from "../data/6d-h17-das-ls.json";
import s17Json from "../data/6d-s17-das-ls.json";

/** Table codes (rules.md §5). */
export const C_H = 0;
export const C_S = 1;
export const C_D = 2;
export const C_DS = 3;
export const C_P = 4;
export const C_RH = 5;
export const C_RS = 6;
export const C_RP = 7;

const CODE_BY_TEXT: Readonly<Record<string, number>> = { H: C_H, S: C_S, D: C_D, Ds: C_DS, P: C_P, Rh: C_RH, Rs: C_RS, Rp: C_RP };
export const TEXT_BY_CODE: readonly string[] = ["H", "S", "D", "Ds", "P", "Rh", "Rs", "Rp"];

const DEALER_COLUMNS = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "A"] as const;

/**
 * Compiled table. Index = key * 10 + upIndex.
 * hard: key = hard total 4..21. soft: key = soft total 13..21. pairs: key = card points (1 = aces).
 */
export interface CompiledTables {
  readonly id: string;
  readonly hard: Int8Array;
  readonly soft: Int8Array;
  readonly pairs: Int8Array;
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function parseRow(row: unknown, where: string): number[] {
  if (!Array.isArray(row) || row.length !== 10) throw new Error(`Strategy table ${where}: need 10 columns`);
  return row.map((cell: unknown) => {
    const code = typeof cell === "string" ? CODE_BY_TEXT[cell] : undefined;
    if (code === undefined) throw new Error(`Strategy table ${where}: bad code ${String(cell)}`);
    return code;
  });
}

function pairKeyPoints(key: string): number {
  if (key === "AA") return 1;
  if (key === "TT") return 10;
  const p = Number(key[0]);
  if (key.length !== 2 || key[0] !== key[1] || !(p >= 2 && p <= 9)) throw new Error(`Bad pair key ${key}`);
  return p;
}

/** Parse one of Lou's JSON files. Throws if anything is missing or malformed. */
export function parseStrategyTable(json: unknown): CompiledTables {
  if (!isRecord(json) || typeof json.ruleset !== "string") throw new Error("Strategy table: bad root");
  const dealer = json.dealer;
  if (!Array.isArray(dealer) || dealer.join(",") !== DEALER_COLUMNS.join(",")) throw new Error("Strategy table: bad dealer columns");
  const { hard, soft, pairs } = json;
  if (!isRecord(hard) || !isRecord(soft) || !isRecord(pairs)) throw new Error("Strategy table: missing sections");
  const out = { id: json.ruleset, hard: new Int8Array(22 * 10).fill(-1), soft: new Int8Array(22 * 10).fill(-1), pairs: new Int8Array(11 * 10).fill(-1) };
  for (let t = 4; t <= 21; t++) parseRow(hard[String(t)], `hard ${t}`).forEach((c, u) => (out.hard[t * 10 + u] = c));
  for (let t = 13; t <= 21; t++) parseRow(soft[`A${t - 11}`], `soft A${t - 11}`).forEach((c, u) => (out.soft[t * 10 + u] = c));
  const pairKeys = Object.keys(pairs);
  if (pairKeys.length !== 10) throw new Error("Strategy table: need 10 pair rows");
  for (const key of pairKeys) {
    const p = pairKeyPoints(key);
    parseRow(pairs[key], `pairs ${key}`).forEach((c, u) => (out.pairs[p * 10 + u] = c));
  }
  return out;
}

const S17 = parseStrategyTable(s17Json);
const H17 = parseStrategyTable(h17Json);

const cache = new Map<string, CompiledTables>();

/** Base table for the rules plus the no-surrender / no-DAS transforms (rules.md §5). */
export function compileTables(rules: RuleSet): CompiledTables {
  const noSurrender = rules.surrender === "none";
  const noDas = !rules.doubleAfterSplit;
  const key = `${rules.dealerHitsSoft17 ? "h17" : "s17"}|${noSurrender ? "nr" : "ls"}|${noDas ? "nodas" : "das"}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const base = rules.dealerHitsSoft17 ? H17 : S17;
  const hard = Int8Array.from(base.hard);
  const soft = Int8Array.from(base.soft);
  const pairs = Int8Array.from(base.pairs);
  if (noSurrender) {
    for (const arr of [hard, soft, pairs]) {
      for (let i = 0; i < arr.length; i++) {
        if (arr[i] === C_RH) arr[i] = C_H;
        else if (arr[i] === C_RS) arr[i] = C_S;
        else if (arr[i] === C_RP) arr[i] = C_P;
      }
    }
  }
  if (noDas) {
    for (let u = 0; u < 10; u++) {
      const vs4to7 = u >= 2 && u <= 5;
      const vs3to6 = u >= 1 && u <= 4;
      pairs[2 * 10 + u] = vs4to7 ? C_P : C_H;
      pairs[3 * 10 + u] = vs4to7 ? C_P : C_H;
      pairs[4 * 10 + u] = C_H;
      pairs[6 * 10 + u] = vs3to6 ? C_P : C_H;
    }
  }
  const compiled: CompiledTables = { id: `${base.id}${noSurrender ? "+nr" : ""}${noDas ? "+nodas" : ""}`, hard, soft, pairs };
  cache.set(key, compiled);
  return compiled;
}
