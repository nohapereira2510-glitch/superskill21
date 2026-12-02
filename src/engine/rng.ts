import type { CreateRandFn, Rand } from "./types";

/**
 * mulberry32: tiny, fast 32-bit PRNG. Returns floats in [0, 1).
 * All engine/strategy/sim randomness flows from one of these.
 */
export const mulberry32: CreateRandFn = (seed) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** Alias matching folder-layout naming. */
export const createRand: CreateRandFn = mulberry32;

interface Swappable<T> {
  length: number;
  [index: number]: T;
}

/** Fisher–Yates, in place, over arrays or typed arrays. Consumes exactly length - 1 draws. */
export function shuffleInPlace<T, A extends Swappable<T>>(arr: A, rand: Rand, length: number = arr.length): A {
  for (let i = length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = arr[i] as T;
    arr[i] = arr[j] as T;
    arr[j] = tmp;
  }
  return arr;
}
