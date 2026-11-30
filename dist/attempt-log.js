// How each capture attempt went, finished or not, so that a face that could not be measured leaves
// a trace (2026-11-30). Sent: how it ended, how long it took, how often each reason refused a
// frame, face size, head angle, picture brightness and size. Never a picture, a name, gender or age.
// Without a network the log waits in this browser, like the measurements (collect.js).
import { APP_VERSION } from "./collect.js";

export const DEFAULT_LOG_ENDPOINT = "https://project-zek4t.vercel.app/api/attempt";
const QUEUE_KEY = "sang.attempts";
const QUEUE_MAX = 200;
const read = () => { try { return JSON.parse(localStorage.getItem(QUEUE_KEY) || "[]"); } catch { return []; } };
const write = (queue) => { try { localStorage.setItem(QUEUE_KEY, JSON.stringify(queue.slice(-QUEUE_MAX))); } catch { /* storage may be blocked */ } };

let sending = null;
/** Sends what is waiting, oldest first. A log the server refuses as malformed is dropped. */
export function flushLogs(endpoint = DEFAULT_LOG_ENDPOINT) {
  sending ??= (async () => {
    for (let queue = read(); endpoint && queue.length; queue = read()) {
      let status = 0;
      try { status = (await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ log: queue[0] }), keepalive: true })).status; } catch { /* offline */ }
      if (status !== 204 && status !== 400) return false;
      write(read().slice(1));
    }
    return true;
  })().finally(() => { sending = null; });
  return sending;
}

/** Keeps one attempt and sends it. screen: "pc" or "m". */
export function logAttempt(screen, summary, endpoint = DEFAULT_LOG_ENDPOINT) {
  if (!endpoint || !summary) return Promise.resolve(false);
  write([...read(), { ...summary, screen, appVersion: APP_VERSION }]);
  return flushLogs(endpoint);
}
