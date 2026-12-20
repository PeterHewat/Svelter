<script lang="ts">
  import { api } from "@convex/api";
  import { useQuery } from "convex-svelte";

  import { convexAuthReady } from "#lib/convex-auth-ready.svelte.ts";
  import { useTranslation } from "#lib/i18n.ts";
  import { userAgentLabel } from "#lib/user-agent-label.ts";

  /**
   * Recent sign-ins, sign-outs and revoked sessions for the signed-in
   * account, newest first.
   */
  interface Props {
    /** Classes for the outer `<section>`. */
    class?: string;
  }

  let { class: className = "" }: Props = $props();

  const i18n = useTranslation();
  const history = useQuery(api.securityHistory.listMine, () =>
    convexAuthReady.ready ? {} : "skip",
  );

  function when(createdAt: number): string {
    return new Date(createdAt).toLocaleString(i18n.locale, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }
</script>

<section class={className} aria-labelledby="account-history">
  <h2 id="account-history" class="mb-1 text-lg font-semibold">
    {i18n.t("user.historyTitle")}
  </h2>
  <p class="text-muted-foreground mb-3 text-sm">
    {i18n.t("user.historyHint")}
  </p>
  {#if history.error}
    <p class="text-destructive text-sm" role="alert">
      {i18n.t("common.error")}
    </p>
  {:else if history.data === undefined}
    <p class="text-muted-foreground text-sm" role="status">
      {i18n.t("common.loading")}
    </p>
  {:else if history.data.length === 0}
    <p class="text-muted-foreground text-sm">{i18n.t("user.historyEmpty")}</p>
  {:else}
    <ul class="flex flex-col gap-2">
      {#each history.data as event (event.id)}
        <li class="border-border rounded-md border px-3 py-2 text-sm">
          <p class="font-medium">
            {i18n.t(`user.historyEvents.${event.eventType}`)}
            {#if event.authMethod}
              <span class="text-muted-foreground font-normal">
                {i18n.t(`user.historyMethods.${event.authMethod}`)}
              </span>
            {/if}
          </p>
          <p class="text-muted-foreground">
            <time datetime={new Date(event.createdAt).toISOString()}>
              {when(event.createdAt)}
            </time>
            · {userAgentLabel(event.userAgent) ??
              i18n.t("user.historyUnknownDevice")}
            {#if event.ipAddress}· {event.ipAddress}{/if}
          </p>
        </li>
      {/each}
    </ul>
  {/if}
</section>
