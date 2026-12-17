<script lang="ts">
  import AuthModal from "#lib/components/auth-modal.svelte";
  import ConvexBetterAuthSync from "#lib/components/convex-better-auth-sync.svelte";
  import { initConvexFromEnv } from "#lib/init-convex-from-env.ts";

  initConvexFromEnv();

  interface Props {
    children: import("svelte").Snippet;
  }

  let { children }: Props = $props();
</script>

<ConvexBetterAuthSync />
{@render children()}
<AuthModal />
