<script lang="ts">
  import type { Snippet } from "svelte";

  import type { Locale } from "#lib/i18n.ts";
  import { setMarketingContext } from "#lib/marketing-context.ts";

  interface Props {
    lang: Locale;
    children?: Snippet;
  }

  let { lang, children }: Props = $props();

  setMarketingContext(() => lang);
</script>

{@render children?.()}
