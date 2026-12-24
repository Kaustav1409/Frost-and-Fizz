import dns from "dns";
import https from "https";

const publicResolver = new dns.Resolver();
publicResolver.setServers(["8.8.8.8", "1.1.1.1"]);

/**
 * Custom DNS lookup that uses the OS resolver first, and falls back to public
 * DNS (8.8.8.8 / 1.1.1.1) ONLY if OS DNS fails for *.neon.tech hosts (e.g.,
 * local ISP DNS servers that refuse *.neon.tech queries during development).
 */
export function lookupNeonWithFallback(
  hostname: string,
  options: dns.LookupOptions,
  callback: (
    err: NodeJS.ErrnoException | null,
    address: string | dns.LookupAddress[],
    family?: number,
  ) => void,
): void {
  dns.lookup(hostname, options, (err, address, family) => {
    if (!err || !hostname.endsWith(".neon.tech")) {
      callback(err, address, family);
      return;
    }

    publicResolver.resolve4(hostname, (rErr, addresses) => {
      if (rErr || !addresses || addresses.length === 0) {
        callback(err, address, family);
        return;
      }

      if (options.all) {
        callback(
          null,
          addresses.map((ip) => ({ address: ip, family: 4 })),
        );
      } else {
        callback(null, addresses[0]!, 4);
      }
    });
  });
}

let cachedNeonHttpsAgent: https.Agent | null = null;

export function getNeonHttpsAgent(): https.Agent {
  if (!cachedNeonHttpsAgent) {
    cachedNeonHttpsAgent = new https.Agent({
      keepAlive: true,
      lookup: lookupNeonWithFallback as unknown as https.AgentOptions["lookup"],
    });
  }
  return cachedNeonHttpsAgent;
}

/**
 * Fetch-compatible function using Node's https module with our Neon DNS
 * fallback agent so @neondatabase/serverless connects reliably even when
 * the local OS DNS refuses *.neon.tech.
 */
export function neonFallbackFetch(
  input: string | URL | Request,
  init?: RequestInit,
): Promise<Response> {
  const urlStr =
    typeof input === "string"
      ? input
      : input instanceof URL
        ? input.toString()
        : input.url;
  const parsedUrl = new URL(urlStr);

  if (!parsedUrl.hostname.endsWith(".neon.tech")) {
    return globalThis.fetch(input, init);
  }

  return new Promise<Response>((resolve, reject) => {
    const headersObj: Record<string, string> = {};
    if (init?.headers) {
      const h = new Headers(init.headers);
      h.forEach((value, key) => {
        headersObj[key] = value;
      });
    }

    const req = https.request(
      {
        protocol: parsedUrl.protocol,
        hostname: parsedUrl.hostname,
        port: parsedUrl.port || 443,
        path: `${parsedUrl.pathname}${parsedUrl.search}`,
        method: init?.method ?? "GET",
        headers: headersObj,
        agent: getNeonHttpsAgent(),
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on("data", (chunk: Buffer) => chunks.push(chunk));
        res.on("end", () => {
          const body = Buffer.concat(chunks);
          const responseHeaders = new Headers();
          for (const [key, val] of Object.entries(res.headers)) {
            if (typeof val === "string") {
              responseHeaders.set(key, val);
            } else if (Array.isArray(val)) {
              responseHeaders.set(key, val.join(", "));
            }
          }
          resolve(
            new Response(body, {
              status: res.statusCode ?? 500,
              statusText: res.statusMessage ?? "",
              headers: responseHeaders,
            }),
          );
        });
      },
    );

    req.on("error", reject);

    if (init?.body) {
      if (typeof init.body === "string") {
        req.write(init.body);
      } else if (init.body instanceof Uint8Array) {
        req.write(Buffer.from(init.body));
      } else if (init.body instanceof ArrayBuffer) {
        req.write(Buffer.from(init.body));
      }
    }

    req.end();
  });
}
