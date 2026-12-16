<script lang="ts">
  import LegalIntroBody from "#lib/components/legal-intro-body.svelte";
  import Reveal from "#lib/components/reveal.svelte";
  import SubprocessorTable from "#lib/components/subprocessor-table.svelte";
  import { LEGAL_LAST_UPDATED } from "#lib/legal-content.ts";
  import type { LegalSecurityContent } from "#lib/marketing-content.ts";
  import { useMarketingT } from "#lib/marketing-context.ts";

  interface Props {
    content: LegalSecurityContent;
  }

  let { content }: Props = $props();

  const t = useMarketingT();
</script>

<LegalIntroBody intro={content.intro} lastUpdated={LEGAL_LAST_UPDATED} />
<Reveal delay={80}>
  <h2 class="mt-8 text-lg font-semibold">{t("security.subprocessorsTitle")}</h2>
  <SubprocessorTable rows={content.subprocessors} />
</Reveal>
