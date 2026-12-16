<script lang="ts">
  import { cn } from "@repo/utils";

  let { class: className }: { class?: string } = $props();
</script>

<svg
  xmlns="http://www.w3.org/2000/svg"
  viewBox="2 2 20 20"
  class={cn("size-5 shrink-0", className)}
  aria-hidden="true"
>
  <path
    fill="#EA4335"
    d="M12 10.2v3.6h5.1c-.2 1.2-.9 2.3-1.9 3l3.1 2.4c1.8-1.7 2.9-4.1 2.9-7 0-.7-.1-1.3-.2-1.9H12z"
  />
  <path
    fill="#34A853"
    d="M6.6 14.3 5.8 14.9l-2.5 1.9C4.8 20 8.1 22 12 22c2.7 0 5-.9 6.7-2.4l-3.1-2.4c-.9.6-2 .9-3.6.9-2.8 0-5.1-1.9-5.9-4.4z"
  />
  <path
    fill="#4A90E2"
    d="M3.3 7.2C2.5 8.7 2 10.3 2 12s.5 3.3 1.3 4.8l3.3-2.5C6.2 13.4 6 12.7 6 12s.2-1.4.5-2L3.3 7.2z"
  />
  <path
    fill="#FBBC05"
    d="M12 5.9c1.5 0 2.8.5 3.8 1.5l2.8-2.8C16.9 2.7 14.7 2 12 2 8.1 2 4.8 4 3.3 7.2L6.5 9.7C7.4 7.2 9.6 5.9 12 5.9z"
  />
</svg>
