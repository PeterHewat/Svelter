import {
  CloudflareApiError,
  cloudflareFetch,
  type CloudflareZone,
  isCloudflareAlreadyExistsError,
} from "./cloudflare-api";

/** A DNS record to create in Cloudflare. */
export type DnsRecordInput = {
  name: string;
  type: string;
  content: string;
};

type CloudflareDnsRecord = {
  id: string;
  type: string;
  name: string;
  content: string;
  proxied?: boolean;
};

export type EnsureCloudflareDnsRecordOptions = {
  /** Cloudflare proxy (orange cloud). Defaults to DNS-only. */
  proxied?: boolean;
};

export type EnsureCloudflareDnsRecordResult =
  "created" | "exists" | "updated" | "fixed_proxy";

function normalizeDnsName(name: string): string {
  return name.trim().toLowerCase().replace(/\.$/, "");
}

function normalizeDnsContent(content: string): string {
  return content.trim().toLowerCase().replace(/\.$/, "");
}

/**
 * Creates or updates a DNS record when name/type match but content or proxy differs.
 *
 * @param token - Cloudflare API token
 * @param zone - Cloudflare zone
 * @param record - Record to ensure
 * @param options - Optional proxy status
 */
export async function ensureCloudflareDnsRecord(
  token: string,
  zone: CloudflareZone,
  record: DnsRecordInput,
  options?: EnsureCloudflareDnsRecordOptions,
): Promise<EnsureCloudflareDnsRecordResult> {
  const proxied = options?.proxied ?? false;
  const existing = await cloudflareFetch<CloudflareDnsRecord[]>(
    token,
    `/zones/${zone.id}/dns_records?type=${encodeURIComponent(record.type)}&name=${encodeURIComponent(record.name)}`,
  );

  const sameName = existing.find(
    (row) =>
      row.type.toUpperCase() === record.type.toUpperCase() &&
      normalizeDnsName(row.name) === normalizeDnsName(record.name),
  );

  if (sameName) {
    const contentMatch =
      normalizeDnsContent(sameName.content) ===
      normalizeDnsContent(record.content);
    const proxiedMatch = (sameName.proxied ?? false) === proxied;

    if (contentMatch && proxiedMatch) {
      return "exists";
    }

    await cloudflareFetch(
      token,
      `/zones/${zone.id}/dns_records/${sameName.id}`,
      {
        method: "PATCH",
        body: {
          type: record.type,
          name: record.name,
          content: record.content,
          proxied,
        },
      },
    );

    if (!contentMatch) {
      return "updated";
    }
    return "fixed_proxy";
  }

  try {
    await cloudflareFetch(token, `/zones/${zone.id}/dns_records`, {
      method: "POST",
      body: {
        type: record.type,
        name: record.name,
        content: record.content,
        proxied,
      },
    });
    return "created";
  } catch (err) {
    if (
      err instanceof CloudflareApiError &&
      isCloudflareAlreadyExistsError(err)
    ) {
      return "exists";
    }
    throw err;
  }
}
