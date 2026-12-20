<script lang="ts">
  import { openAuthModal } from "#lib/auth-ui.svelte.ts";
  import AuthAccountButton from "#lib/components/auth-account-button.svelte";
  import AuthAccountUserButton from "#lib/components/auth-account-user-button.svelte";
  import { useTranslation } from "#lib/i18n.ts";
  import { useAppAuth } from "#lib/use-app-auth.svelte.ts";

  const { t } = useTranslation();
  const auth = useAppAuth();
</script>

{#if auth.user}
  <AuthAccountUserButton
    name={auth.user.name}
    email={auth.user.email}
    image={auth.user.image}
    onSignOut={auth.signOut}
  />
{:else}
  <AuthAccountButton
    loading={auth.isLoading}
    ariaLabel={auth.isLoading ? t("common.loading") : t("auth.openAuth")}
    onclick={() => openAuthModal()}
  />
{/if}
