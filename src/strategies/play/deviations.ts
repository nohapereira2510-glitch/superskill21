/** Lou's deviations.json (Illustrious 18 + Fab 4), parsed, validated and compiled. */
import deviationsJson from "../data/deviations.json";
import { A_DOUBLE, A_HIT, A_STAND } from "./actions";

export type DeviationKind = "insurance" | "hard" | "pair" | "surrender";

export interface Deviation {
  readonly id: string;
  readonly kind: DeviationKind;
  readonly hand: string;
  readonly dealer: string;
  readonly play: "S" | "H" | "D" | "P" | "R" | "I";
  readonly index: number;
  readonly dir: ">=" | "<";
}

/** Compiled lookups. index NaN = no entry. dir +1 means ">=", -1 means "<". */
export interface CompiledDeviations {
  readonly insuranceIndex: number;
  readonly insuranceDir: number;
  /** key = hard total * 10 + upIndex */
  readonly surrIndex: Float64Array;
  readonly surrDir: Int8Array;
  readonly hardIndex: Float64Array;
  readonly hardDir: Int8Array;
  /** A_STAND / A_HIT / A_DOUBLE */
  readonly hardPlay: Int8Array;
  /** key = pair points * 10 + upIndex */
  readonly pairIndex: Float64Array;
  readonly pairDir: Int8Array;
}

const KINDS: readonly string[] = ["insurance", "hard", "pair", "surrender"];
const PLAYS: readonly string[] = ["S", "H", "D", "P", "R", "I"];
const DEALERS: readonly string[] = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "A"];

export function parseDeviations(json: unknown): Deviation[] {
  if (!Array.isArray(json)) throw new Error("deviations.json: expected an array");
  return json.map((raw: unknown) => {
    if (typeof raw !== "object" || raw === null) throw new Error("deviations.json: bad entry");
    const e = raw as Record<string, unknown>;
    const ok =
      typeof e.id === "string" &&
      typeof e.hand === "string" &&
      typeof e.dealer === "string" &&
      DEALERS.includes(e.dealer) &&
      typeof e.play === "string" &&
      PLAYS.includes(e.play) &&
      typeof e.index === "number" &&
      (e.dir === ">=" || e.dir === "<") &&
      typeof e.kind === "string" &&
      KINDS.includes(e.kind);
    if (!ok) throw new Error(`deviations.json: invalid entry ${JSON.stringify(raw)}`);
    return e as unknown as Deviation;
  });
}

export const DEVIATIONS: readonly Deviation[] = Object.freeze(parseDeviations(deviationsJson));

function pairPoints(hand: string): number {
  if (hand === "TT") return 10;
  if (hand === "AA") return 1;
  return Number(hand[0]);
}

export function compileDeviations(list: readonly Deviation[]): CompiledDeviations {
  const mk = (n: number) => new Float64Array(n).fill(NaN);
  const out = {
    insuranceIndex: NaN,
    insuranceDir: 1,
    surrIndex: mk(220),
    surrDir: new Int8Array(220),
    hardIndex: mk(220),
    hardDir: new Int8Array(220),
    hardPlay: new Int8Array(220),
    pairIndex: mk(110),
    pairDir: new Int8Array(110),
  };
  for (const d of list) {
    const u = DEALERS.indexOf(d.dealer);
    const dir = d.dir === ">=" ? 1 : -1;
    switch (d.kind) {
      case "insurance":
        out.insuranceIndex = d.index;
        out.insuranceDir = dir;
        break;
      case "surrender": {
        const k = Number(d.hand) * 10 + u;
        out.surrIndex[k] = d.index;
        out.surrDir[k] = dir;
        break;
      }
      case "hard": {
        const k = Number(d.hand) * 10 + u;
        out.hardIndex[k] = d.index;
        out.hardDir[k] = dir;
        out.hardPlay[k] = d.play === "S" ? A_STAND : d.play === "D" ? A_DOUBLE : A_HIT;
        break;
      }
      case "pair": {
        const k = pairPoints(d.hand) * 10 + u;
        out.pairIndex[k] = d.index;
        out.pairDir[k] = dir;
        break;
      }
      default: {
        const never: never = d.kind;
        throw new Error(`Unknown deviation kind ${String(never)}`);
      }
    }
  }
  return out;
}

/** TC <dir> index. NaN index (no entry) is never true. */
export function devHolds(tc: number, index: number, dir: number): boolean {
  return dir > 0 ? tc >= index : tc < index;
}
