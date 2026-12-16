<script lang="ts">
  import Reveal from "#lib/components/reveal.svelte";
  import { LEGAL_IS_TEMPLATE } from "#lib/legal-content.ts";
  import { useMarketingLang, useMarketingT } from "#lib/marketing-context.ts";

  interface Props {
    /** Opening paragraph under the page title. */
    intro: string;
    /** ISO date (`YYYY-MM-DD`) of the last change, shown as "Last updated". */
    lastUpdated: string;
  }

  let { intro, lastUpdated }: Props = $props();

  const t = useMarketingT();
  const lang = useMarketingLang();
  const updatedLabel = $derived(
    new Intl.DateTimeFormat(lang, {
      dateStyle: "long",
      timeZone: "UTC",
    }).format(new Date(`${lastUpdated}T00:00:00Z`)),
  );
</script>

<Reveal>
  {#if LEGAL_IS_TEMPLATE}
    <p
      class="border-border bg-muted text-foreground mt-6 max-w-2xl rounded-md border px-4 py-3 text-sm"
      role="note"
    >
      {t("legal.templateNotice")}
    </p>
  {/if}
  <p class="text-muted-foreground mt-4 text-sm">
    {t("legal.lastUpdated")}
    <time datetime={lastUpdated}>{updatedLabel}</time>
  </p>
  {#if lang !== "en"}
    <p class="text-muted-foreground mt-2 text-sm">
      {t("legal.englishOnly")}
    </p>
  {/if}
  <p class="text-muted-foreground mt-4 max-w-2xl text-lg" lang="en">{intro}</p>
</Reveal>
