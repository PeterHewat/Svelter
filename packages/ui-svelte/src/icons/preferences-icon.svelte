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
  <path d="M3 7h15" />
  <circle cx="20" cy="7" r="2.5" />
  <path d="M7 17h15" />
  <circle cx="4" cy="17" r="2.5" />
</svg>
