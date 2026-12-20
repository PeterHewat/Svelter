<script lang="ts">
  import { page } from "$app/state";
  import { SiteFooter } from "@repo/ui-svelte";
  import { siteMainContainerClass } from "@repo/utils/chrome";
  import { onMount } from "svelte";

  import {
    authLoad,
    getAuthShell,
    initAuthLoad,
    requestAuthLoad,
  } from "#lib/auth-load.svelte.ts";
  import { needsAuthForRoute } from "#lib/auth-routes.ts";
  import AppHeader from "#lib/components/app-header.svelte";
  import { useTranslation } from "#lib/i18n.ts";

  interface Props {
    copyright: string;
    marketingHomeHref?: string;
    children: import("svelte").Snippet;
  }

  let { copyright, marketingHomeHref, children }: Props = $props();

  const { t } = useTranslation();

  const routeNeedsAuth = $derived(
    needsAuthForRoute(page.url.pathname, page.url.searchParams),
  );

  const headerMode = $derived.by(() => {
    if (authLoad.status === "ready") return "ready" as const;
    if (authLoad.requested || routeNeedsAuth) return "loading" as const;
    return "anonymous" as const;
  });

  const showRouteLoading = $derived(
    routeNeedsAuth && authLoad.status !== "ready",
  );

  const showAnonymousMain = $derived(
    !routeNeedsAuth && authLoad.status !== "ready",
  );

  const AuthShell = $derived(getAuthShell());

  onMount(() => {
    initAuthLoad();
  });

  $effect(() => {
    if (routeNeedsAuth) {
      requestAuthLoad();
    }
  });

  $effect(() => {
    if (authLoad.status === "ready") return;
    if (!authLoad.requested && authLoad.status === "idle") return;
    void import("#lib/load-auth-shell.ts").then((module) =>
      module.loadAuthShell(),
    );
  });
</script>

{#if authLoad.status === "ready" && AuthShell}
  <AuthShell>
    <div class="flex min-h-screen flex-col">
      <AppHeader mode="ready" />
      <main class={siteMainContainerClass}>
        {@render children()}
      </main>
      <SiteFooter {copyright} homeHref={marketingHomeHref} />
    </div>
  </AuthShell>
{:else}
  <div class="flex min-h-screen flex-col">
    <AppHeader mode={headerMode} />
    <main class={siteMainContainerClass}>
      {#if showRouteLoading}
        <p class="text-muted-foreground mt-24 text-center" role="status">
          {t("common.loading")}
        </p>
      {:else if showAnonymousMain}
        {@render children()}
      {/if}
    </main>
    <SiteFooter {copyright} homeHref={marketingHomeHref} />
  </div>
{/if}
