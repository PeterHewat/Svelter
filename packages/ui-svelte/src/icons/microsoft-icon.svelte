<script lang="ts">
  import { cn } from "@repo/utils";

  let { class: className }: { class?: string } = $props();
</script>

<svg
  xmlns="http://www.w3.org/2000/svg"
  viewBox="1 1 21 21"
  class={cn("size-5 shrink-0", className)}
  aria-hidden="true"
>
  <path fill="#f35325" d="M1 1h10v10H1z" />
  <path fill="#81bc06" d="M12 1h10v10H12z" />
  <path fill="#05a6f0" d="M1 12h10v10H1z" />
  <path fill="#ffba08" d="M12 12h10v10H12z" />
</svg>
