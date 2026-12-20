<script lang="ts">
  import { goto } from "$app/navigation";
  import { Button, SubmitButton } from "@repo/ui-svelte";
  import { cn } from "@repo/utils";
  import { focusRing } from "@repo/utils/focus";
  import { onMount } from "svelte";

  import { authClient } from "#lib/auth-client.ts";
  import { authErrorKey } from "#lib/auth-errors.ts";
  import AccountPasskeys from "#lib/components/account-passkeys.svelte";
  import AccountSecurityHistory from "#lib/components/account-security-history.svelte";
  import { useTranslation } from "#lib/i18n.ts";
  import { useAppAuth } from "#lib/use-app-auth.svelte.ts";

  /**
   * Account management for signed-in users: display name, password, passkeys,
   * security history, sign-out and account deletion (Better Auth).
   */
  const { t } = useTranslation();
  const auth = useAppAuth();

  const inputClass = cn(
    "border-border bg-background w-full rounded-md border px-3 py-2",
    focusRing,
  );
  const sectionClass = "border-border mt-6 rounded-md border p-4";

  let name = $state(auth.user?.name ?? "");
  let currentPassword = $state("");
  let newPassword = $state("");
  let hasPassword = $state(false);
  let confirmingDelete = $state(false);
  let pending = $state<"name" | "password" | "delete" | null>(null);
  let message = $state<{
    section: string;
    text: string;
    error: boolean;
  } | null>(null);

  onMount(() => {
    void authClient.listAccounts().then(({ data }: { data: unknown }) => {
      hasPassword = Array.isArray(data)
        ? data.some(
            (account: { providerId?: string }) =>
              account.providerId === "credential",
          )
        : false;
    });
  });

  function report(section: string, text: string, error = false): void {
    message = { section, text, error };
  }

  async function saveName(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    pending = "name";
    const { error } = await authClient.updateUser({ name: name.trim() });
    pending = null;
    if (error) report("name", t("user.actionFailed"), true);
    else report("name", t("user.saved"));
  }

  async function changePassword(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    pending = "password";
    const { error } = await authClient.changePassword({
      currentPassword,
      newPassword,
      revokeOtherSessions: true,
    });
    pending = null;
    if (error) {
      report("password", t(`auth.errors.${authErrorKey(error)}`), true);
      return;
    }
    currentPassword = "";
    newPassword = "";
    report("password", t("user.passwordChanged"));
  }

  async function deleteAccount(): Promise<void> {
    pending = "delete";
    const { error } = await authClient.deleteUser({});
    pending = null;
    if (error) {
      report("delete", t("user.deleteFailed"), true);
      return;
    }
    await auth.signOut();
    void goto("/");
  }
</script>

{#snippet status(section: string)}
  {#if message?.section === section}
    <p
      class={cn(
        "text-sm",
        message.error ? "text-destructive" : "text-muted-foreground",
      )}
      role={message.error ? "alert" : "status"}
    >
      {message.text}
    </p>
  {/if}
{/snippet}

<section class={sectionClass} aria-labelledby="account-profile">
  <h2 id="account-profile" class="mb-3 text-lg font-semibold">
    {t("user.profileTitle")}
  </h2>
  <form class="flex flex-col gap-3" onsubmit={saveName}>
    <label class="flex flex-col gap-1 text-sm">
      {t("auth.name")}
      <input
        class={inputClass}
        name="name"
        autocomplete="name"
        maxlength={100}
        required
        bind:value={name}
      />
    </label>
    {@render status("name")}
    <SubmitButton
      class="self-start"
      pending={pending === "name"}
      pendingLabel={t("auth.pending")}
    >
      {t("common.save")}
    </SubmitButton>
  </form>
</section>

{#if hasPassword}
  <section class={sectionClass} aria-labelledby="account-password">
    <h2 id="account-password" class="mb-3 text-lg font-semibold">
      {t("auth.password")}
    </h2>
    <form class="flex flex-col gap-3" onsubmit={changePassword}>
      <label class="flex flex-col gap-1 text-sm">
        {t("user.currentPassword")}
        <input
          class={inputClass}
          name="current-password"
          type="password"
          autocomplete="current-password"
          required
          bind:value={currentPassword}
        />
      </label>
      <label class="flex flex-col gap-1 text-sm">
        {t("auth.newPassword")}
        <input
          class={inputClass}
          name="new-password"
          type="password"
          autocomplete="new-password"
          minlength={8}
          maxlength={128}
          required
          bind:value={newPassword}
        />
      </label>
      {@render status("password")}
      <SubmitButton
        class="self-start"
        pending={pending === "password"}
        pendingLabel={t("auth.pending")}
      >
        {t("user.changePassword")}
      </SubmitButton>
    </form>
  </section>
{/if}

<AccountPasskeys class={sectionClass} />

<AccountSecurityHistory class={sectionClass} />

<section class={sectionClass} aria-labelledby="account-session">
  <h2 id="account-session" class="mb-3 text-lg font-semibold">
    {t("user.sessionTitle")}
  </h2>
  <Button
    type="button"
    variant="secondary"
    onclick={async () => {
      await auth.signOut();
      void goto("/");
    }}
  >
    {t("auth.logout")}
  </Button>
</section>

<section class={sectionClass} aria-labelledby="account-delete">
  <h2 id="account-delete" class="mb-2 text-lg font-semibold">
    {t("user.deleteTitle")}
  </h2>
  <p class="text-muted-foreground mb-3 text-sm">{t("user.deleteHint")}</p>
  {@render status("delete")}
  {#if confirmingDelete}
    <div class="flex flex-wrap gap-2">
      <Button
        type="button"
        class="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
        isLoading={pending === "delete"}
        onclick={deleteAccount}
      >
        {t("user.deleteConfirm")}
      </Button>
      <Button
        type="button"
        variant="ghost"
        disabled={pending === "delete"}
        onclick={() => (confirmingDelete = false)}
      >
        {t("common.cancel")}
      </Button>
    </div>
  {:else}
    <Button
      type="button"
      variant="secondary"
      onclick={() => (confirmingDelete = true)}
    >
      {t("user.deleteButton")}
    </Button>
  {/if}
</section>
