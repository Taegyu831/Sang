// Sends small anonymous records to the project's server, oldest first. Without a network they wait
// in this browser, like the measurements (collect.js). A record the server refuses as malformed is
// dropped.
const MAX = 200;

/** One box: `key` in localStorage, `field` the name the server expects the record under. */
export function outbox(key, field) {
  const read = () => { try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch { return []; } };
  const write = (queue) => { try { localStorage.setItem(key, JSON.stringify(queue.slice(-MAX))); } catch { /* storage may be blocked */ } };
  let sending = null;
  const flush = (endpoint) => {
    sending ??= (async () => {
      for (let queue = read(); endpoint && queue.length; queue = read()) {
        let status = 0;
        try { status = (await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ [field]: queue[0] }), keepalive: true })).status; } catch { /* offline */ }
        if (status !== 204 && status !== 400) return false;
        write(read().slice(1));
      }
      return true;
    })().finally(() => { sending = null; });
    return sending;
  };
  return { flush, add(record, endpoint) { write([...read(), record]); return flush(endpoint); } };
}
