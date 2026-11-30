// How each capture attempt went, finished or not, so that a face that could not be measured leaves
// a trace (2026-11-30). Sent: how it ended, how long it took, how often each reason refused a
// frame, face size, head angle, picture brightness and size. Never a picture, a name, gender or age.
// Without a network the log waits in this browser, like the measurements (collect.js).
import { APP_VERSION } from "./collect.js";
import { outbox } from "./outbox.js";

export const DEFAULT_LOG_ENDPOINT = "https://project-zek4t.vercel.app/api/attempt";
const box = outbox("sang.attempts", "log");
export const flushLogs = (endpoint = DEFAULT_LOG_ENDPOINT) => box.flush(endpoint);

/** Keeps one attempt and sends it. screen: "pc" or "m". */
export function logAttempt(screen, summary, endpoint = DEFAULT_LOG_ENDPOINT) {
  if (!endpoint || !summary) return Promise.resolve(false);
  return box.add({ ...summary, screen, appVersion: APP_VERSION }, endpoint);
}
