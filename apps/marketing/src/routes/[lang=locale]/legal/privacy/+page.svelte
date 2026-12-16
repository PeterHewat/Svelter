<script lang="ts">
  import LegalDocumentBody from "#lib/components/legal-document-body.svelte";
  import Reveal from "#lib/components/reveal.svelte";
  import { privacyPolicy } from "#lib/legal-content.ts";
  import { useMarketingT } from "#lib/marketing-context.ts";
  import { SITE_NAME } from "#lib/site.ts";

  const t = useMarketingT();
</script>

<svelte:head>
  <title>{t("pages.privacy.title")} — {SITE_NAME}</title>
  <meta name="description" content={t("meta.legalDescription")} />
</svelte:head>

<div class="marketing-container py-16">
  <Reveal>
    <h1 class="text-4xl font-bold">{t("pages.privacy.title")}</h1>
  </Reveal>
  <LegalDocumentBody document={privacyPolicy} />
</div>
