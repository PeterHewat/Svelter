<script lang="ts">
  import { chromeIconClass } from "../icon-chrome";

  let {
    filled = false,
    class: className,
  }: {
    filled?: boolean;
    class?: string;
  } = $props();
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
    fill={filled ? "currentColor" : "none"}
    d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"
  />
  <path d="M4 22v-7" />
</svg>
