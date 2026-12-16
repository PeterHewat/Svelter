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
  <path
    d="M12 21 C10 20 8 18 4 18 C3 18 2 17 2 16 V5 C2 3 3 3 4 3 C7 3 10 4 12 6 Z"
  />
  <path d="M12 6 C14 4 17 3 20 3 C21 3 22 4 22 5 V15" />
  <path d="M5 8 Q7 8.3 9 9.5" />
  <path d="M5 11 Q7 11.3 9 12.5" />

  <path d="M15 13 A2 2 0 1 1 17 15" />
  <circle cx="17" cy="17" r="0.7" fill="currentColor" stroke="none" />
</svg>
