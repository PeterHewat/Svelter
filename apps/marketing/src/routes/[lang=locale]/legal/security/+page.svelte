<script lang="ts">
  import LegalSecurityBody from "#lib/components/legal-security-body.svelte";
  import Reveal from "#lib/components/reveal.svelte";
  import { marketingContent } from "#lib/marketing-content.ts";
  import { useMarketingT } from "#lib/marketing-context.ts";
  import { SITE_NAME } from "#lib/site.ts";

  const t = useMarketingT();
  const content = marketingContent.legal.security;
</script>

<svelte:head>
  <title>{t("pages.security.title")} — {SITE_NAME}</title>
  <meta name="description" content={t("meta.legalDescription")} />
</svelte:head>

<div class="marketing-container py-16">
  <Reveal>
    <h1 class="text-4xl font-bold">{t("pages.security.title")}</h1>
  </Reveal>
  <LegalSecurityBody {content} />
</div>
