<script lang="ts">
  import { chromeIconClass } from "../icon-chrome";

  /** Rounded overlapping-page glyph shared by copy actions across the product. */
  let { class: className }: { class?: string } = $props();
</script>

<svg
  xmlns="http://www.w3.org/2000/svg"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
  class={chromeIconClass(className)}
  aria-hidden="true"
>
  <rect x="9" y="3" width="11" height="16" rx="3" />
  <path d="M6 8v11a3 3 0 0 0 3 3h7" />
</svg>
