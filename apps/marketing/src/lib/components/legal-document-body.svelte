<script lang="ts">
  import LegalIntroBody from "#lib/components/legal-intro-body.svelte";
  import Reveal from "#lib/components/reveal.svelte";
  import SubprocessorTable from "#lib/components/subprocessor-table.svelte";
  import type { LegalDocument } from "#lib/legal-content.ts";
  import { marketingContent } from "#lib/marketing-content.ts";

  interface Props {
    document: LegalDocument;
  }

  let { document }: Props = $props();
</script>

<LegalIntroBody intro={document.intro} lastUpdated={document.lastUpdated} />
<Reveal delay={80}>
  <div class="max-w-3xl" lang="en">
    {#each document.sections as section (section.heading)}
      <section class="mt-10">
        <h2 class="text-lg font-semibold">{section.heading}</h2>
        {#each section.blocks as block, index (index)}
          {#if typeof block === "string"}
            <p class="text-muted-foreground mt-3 leading-relaxed">{block}</p>
          {:else}
            <ul
              class="text-muted-foreground mt-3 list-disc space-y-2 pl-5 leading-relaxed"
            >
              {#each block as item (item)}
                <li>{item}</li>
              {/each}
            </ul>
          {/if}
        {/each}
        {#if section.subprocessors}
          <SubprocessorTable
            rows={marketingContent.legal.security.subprocessors}
          />
        {/if}
      </section>
    {/each}
  </div>
</Reveal>
