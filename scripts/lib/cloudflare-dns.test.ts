import { afterEach, describe, expect, it, mock } from "bun:test";

import type { CloudflareZone } from "./cloudflare-api";
import { ensureCloudflareDnsRecord } from "./cloudflare-dns";

const zone: CloudflareZone = {
  id: "zone_123",
  name: "example.com",
  status: "active",
  name_servers: ["ada.ns.cloudflare.com"],
};

describe("ensureCloudflareDnsRecord", () => {
  afterEach(() => {
    mock.restore();
  });

  it("updates stale CNAME content for the same host", async () => {
    let patched: unknown;
    globalThis.fetch = mock(async (input: RequestInfo, init?: RequestInit) => {
      const url = String(input);
      const method = init?.method ?? "GET";
      if (url.includes("/dns_records?") && method === "GET") {
        return new Response(
          JSON.stringify({
            success: true,
            result: [
              {
                id: "rec_old",
                type: "CNAME",
                name: "www.example.com",
                content: "old-project.pages.dev",
                proxied: false,
              },
            ],
          }),
        );
      }
      if (url.includes("/dns_records/rec_old") && method === "PATCH") {
        patched = JSON.parse(String(init?.body));
        return new Response(JSON.stringify({ success: true, result: {} }));
      }
      throw new Error(`unexpected fetch: ${url} ${init?.method ?? "GET"}`);
    }) as unknown as typeof fetch;

    const outcome = await ensureCloudflareDnsRecord("token", zone, {
      name: "www.example.com",
      type: "CNAME",
      content: "new-project.pages.dev",
    });

    expect(outcome).toBe("updated");
    expect(patched).toEqual({
      type: "CNAME",
      name: "www.example.com",
      content: "new-project.pages.dev",
      proxied: false,
    });
  });

  it("fixes proxied CNAMEs to DNS-only", async () => {
    globalThis.fetch = mock(async (input: RequestInfo, init?: RequestInit) => {
      const url = String(input);
      const method = init?.method ?? "GET";
      if (url.includes("/dns_records?") && method === "GET") {
        return new Response(
          JSON.stringify({
            success: true,
            result: [
              {
                id: "rec_proxy",
                type: "CNAME",
                name: "mail.example.com",
                content: "feedback-smtp.example.net",
                proxied: true,
              },
            ],
          }),
        );
      }
      if (url.includes("/dns_records/rec_proxy") && method === "PATCH") {
        return new Response(JSON.stringify({ success: true, result: {} }));
      }
      throw new Error(`unexpected fetch: ${url}`);
    }) as unknown as typeof fetch;

    const outcome = await ensureCloudflareDnsRecord("token", zone, {
      name: "mail.example.com",
      type: "CNAME",
      content: "feedback-smtp.example.net",
    });

    expect(outcome).toBe("fixed_proxy");
  });
});
