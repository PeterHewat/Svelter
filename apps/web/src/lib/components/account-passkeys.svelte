<script lang="ts">
  import { Button, FingerprintIcon } from "@repo/ui-svelte";
  import { onMount } from "svelte";

  import {
    isPasskeyAvailable,
    type PasskeyRecord,
    passkeys,
  } from "#lib/auth-client.ts";
  import { useTranslation } from "#lib/i18n.ts";
  import { isPasskeyCeremonyCancelled } from "#lib/passkey.ts";

  /**
   * Lists the signed-in user's passkeys and adds or removes them. Adding is
   * offered only where the server's passkey `rpID` covers this host.
   */
  interface Props {
    /** Classes for the outer `<section>`. */
    class?: string;
  }

  let { class: className = "" }: Props = $props();

  const i18n = useTranslation();

  let list = $state<PasskeyRecord[]>([]);
  let available = $state(false);
  let loaded = $state(false);
  let busy = $state(false);
  let errorText = $state<string | null>(null);

  async function load(): Promise<void> {
    const { data, error } = await passkeys.list();
    if (error) errorText = i18n.t("user.actionFailed");
    else list = data ?? [];
    loaded = true;
  }

  onMount(() => {
    void isPasskeyAvailable().then((ok) => (available = ok));
    void load();
  });

  async function add(): Promise<void> {
    busy = true;
    errorText = null;
    try {
      const { error } = await passkeys.add();
      if (error) {
        if (!isPasskeyCeremonyCancelled(error.code)) {
          errorText = i18n.t("user.passkeyFailed");
        }
        return;
      }
      await load();
    } catch {
      errorText = i18n.t("user.passkeyFailed");
    } finally {
      busy = false;
    }
  }

  async function remove(id: string): Promise<void> {
    busy = true;
    errorText = null;
    const { error } = await passkeys.remove(id);
    if (error) errorText = i18n.t("user.actionFailed");
    else list = list.filter((passkey) => passkey.id !== id);
    busy = false;
  }

  function addedOn(passkey: PasskeyRecord): string | null {
    if (!passkey.createdAt) return null;
    const date = new Date(passkey.createdAt);
    if (Number.isNaN(date.getTime())) return null;
    return i18n.t("user.passkeyAdded", {
      date: date.toLocaleDateString(i18n.locale, { dateStyle: "medium" }),
    });
  }
</script>

{#if loaded && (available || list.length > 0)}
  <section class={className} aria-labelledby="account-passkeys">
    <h2 id="account-passkeys" class="mb-1 text-lg font-semibold">
      {i18n.t("user.passkeysTitle")}
    </h2>
    <p class="text-muted-foreground mb-3 text-sm">
      {i18n.t("user.passkeysHint")}
    </p>
    {#if list.length > 0}
      <ul class="mb-3 flex flex-col gap-2">
        {#each list as passkey (passkey.id)}
          <li
            class="border-border flex items-center justify-between gap-2 rounded-md border px-3 py-2"
          >
            <span class="flex min-w-0 items-center gap-2 text-sm">
              <FingerprintIcon class="shrink-0" />
              <span class="truncate">
                {passkey.name?.trim() || i18n.t("user.passkeyName")}
              </span>
              {#if addedOn(passkey)}
                <span class="text-muted-foreground shrink-0">
                  {addedOn(passkey)}
                </span>
              {/if}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={busy}
              onclick={() => void remove(passkey.id)}
            >
              {i18n.t("user.removePasskey")}
            </Button>
          </li>
        {/each}
      </ul>
    {/if}
    {#if errorText}
      <p class="text-destructive mb-3 text-sm" role="alert">{errorText}</p>
    {/if}
    {#if available}
      <Button
        type="button"
        variant="secondary"
        isLoading={busy}
        disabled={busy}
        onclick={() => void add()}
      >
        {i18n.t("user.addPasskey")}
      </Button>
    {/if}
  </section>
{/if}
