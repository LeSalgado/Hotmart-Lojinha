/**
 * safeFetch — resilient server-side HTTPS.
 *
 * Primary path is the native fetch (used in production, where the system has a
 * complete CA trust store). In some local/dev environments Node's bundled CA
 * store can't complete the cert chain for certain hosts (it doesn't do AIA
 * fetching), throwing UNABLE_TO_GET_ISSUER_CERT_LOCALLY even though the cert is
 * valid. In that — and only that — case we fall back to the system `curl`,
 * which validates certificates normally (NO insecure flag). TLS verification is
 * never disabled.
 */
import { spawn } from "child_process";

interface SafeFetchInit {
  method?: string;
  headers?: Record<string, string>;
  body?: string;
}

export interface SafeResponse {
  ok: boolean;
  status: number;
  text(): Promise<string>;
  json(): Promise<unknown>;
}

function isCertChainError(err: unknown): boolean {
  const e = err as { cause?: { code?: string }; code?: string } | undefined;
  const code = e?.cause?.code ?? e?.code;
  return code === "UNABLE_TO_GET_ISSUER_CERT_LOCALLY" ||
         code === "SELF_SIGNED_CERT_IN_CHAIN" ||
         code === "UNABLE_TO_VERIFY_LEAF_SIGNATURE";
}

export async function safeFetch(url: string, init: SafeFetchInit = {}): Promise<SafeResponse> {
  try {
    const res = await fetch(url, { method: init.method, headers: init.headers, body: init.body });
    return {
      ok: res.ok,
      status: res.status,
      text: () => res.text(),
      json: () => res.json(),
    };
  } catch (err) {
    if (!isCertChainError(err)) throw err;
    return curlFetch(url, init);
  }
}

const SENTINEL = "__HTTP_STATUS__";

function curlFetch(url: string, init: SafeFetchInit): Promise<SafeResponse> {
  return new Promise((resolve, reject) => {
    const args = ["-s", "-S", "--max-time", "60", "-w", `${SENTINEL}%{http_code}`];
    if (init.method && init.method !== "GET") args.push("-X", init.method);
    for (const [k, v] of Object.entries(init.headers ?? {})) args.push("-H", `${k}: ${v}`);
    if (init.body != null) args.push("--data-binary", "@-");
    args.push(url);

    const child = spawn("curl", args, { stdio: ["pipe", "pipe", "pipe"] });
    let out = "", errOut = "";
    child.stdout.on("data", (d) => (out += d.toString()));
    child.stderr.on("data", (d) => (errOut += d.toString()));
    child.on("error", reject);
    child.on("close", (code) => {
      if (code !== 0 && !out.includes(SENTINEL)) {
        return reject(new Error(`curl falhou (exit ${code}): ${errOut.trim()}`));
      }
      const idx = out.lastIndexOf(SENTINEL);
      const body = idx >= 0 ? out.slice(0, idx) : out;
      const status = idx >= 0 ? parseInt(out.slice(idx + SENTINEL.length), 10) || 0 : 0;
      resolve({
        ok: status >= 200 && status < 300,
        status,
        text: async () => body,
        json: async () => JSON.parse(body),
      });
    });

    if (init.body != null) { child.stdin.write(init.body); }
    child.stdin.end();
  });
}
