<script lang="ts">
  import { setMarketingContext } from "#lib/marketing-context.ts";
  import type { Locale } from "#lib/i18n.ts";
  import type { Snippet } from "svelte";

  interface Props {
    lang: Locale;
    children?: Snippet;
  }

  let { lang, children }: Props = $props();

  setMarketingContext(() => lang);
</script>

{@render children?.()}
