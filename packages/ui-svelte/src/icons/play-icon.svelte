<script lang="ts">
  import { chromeIconClass } from "../icon-chrome";

  let { class: className }: { class?: string } = $props();
</script>

<svg
  xmlns="http://www.w3.org/2000/svg"
  viewBox="0 0 24 24"
  fill="currentColor"
  class={chromeIconClass(className)}
  aria-hidden="true"
>
  <path d="M8 5v14l11-7Z" />
</svg>
