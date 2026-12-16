<script lang="ts">
  import { chromeIconClass } from "../icon-chrome";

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
  <path d="M8 2v3M16 2v3" />
  <path d="M3 8h18" />
  <rect width="20" height="17" x="2" y="4" rx="2" />
  <text
    x="12"
    y="16.5"
    text-anchor="middle"
    dominant-baseline="central"
    fill="currentColor"
    font-family="ui-sans-serif, system-ui, sans-serif"
    font-size="9"
    font-weight="600"
    stroke="none"
  >
    4
  </text>
</svg>
