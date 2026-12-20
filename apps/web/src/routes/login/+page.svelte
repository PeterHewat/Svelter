<script lang="ts">
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import { onMount } from "svelte";

  import { openAuthModal } from "#lib/auth-ui.svelte.ts";
  import { isAuthEnabled } from "#lib/backend.ts";

  onMount(() => {
    if (!isAuthEnabled()) {
      void goto("/");
      return;
    }

    const redirect = page.url.searchParams.get("redirect");
    openAuthModal(redirect ?? undefined);
    void goto("/", { replace: true });
  });
</script>
