import "server-only";
import { cache } from "react";
import { io } from "next/cache";

/**
 * The time of the current request, in ms.
 *
 * `await io()` keeps everything after it out of every prerender (build-time
 * and prefetch), so callers always see live data: await this before touching
 * the synchronous SQLite database or comparing against expiry times.
 * Memoised per request so one render agrees on what "now" is.
 */
export const requestTime = cache(async () => {
  await io();
  return Date.now();
});
