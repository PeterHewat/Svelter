<script lang="ts">
  import { goto } from "$app/navigation";
  import { cn } from "@repo/utils";
  import {
    iconButtonClass,
    iconSlotClass,
    languageSwitcherMenuItemClass,
    languageSwitcherMenuLinkClass,
  } from "@repo/utils/chrome";
  import { onMount } from "svelte";

  import { useTranslation } from "#lib/i18n.ts";

  interface Props {
    name: string;
    email: string;
    image?: string | null;
    onSignOut: () => Promise<void>;
  }

  let { name, email, image, onSignOut }: Props = $props();

  const { t } = useTranslation();

  let detailsEl = $state<HTMLDetailsElement | undefined>();
  let imageFailed = $state(false);

  const initial = $derived((name || email || "?").trim()[0]!.toUpperCase());

  function close(): void {
    if (detailsEl) detailsEl.open = false;
  }

  async function signOut(): Promise<void> {
    close();
    await onSignOut();
    void goto("/");
  }

  onMount(() => {
    function onDocumentClick(event: MouseEvent) {
      const target = event.target;
      if (
        detailsEl?.open &&
        !(target instanceof Node && detailsEl.contains(target))
      ) {
        close();
      }
    }
    function onKeydown(event: KeyboardEvent) {
      if (event.key === "Escape" && detailsEl?.open) close();
    }
    document.addEventListener("click", onDocumentClick);
    document.addEventListener("keydown", onKeydown);
    return () => {
      document.removeEventListener("click", onDocumentClick);
      document.removeEventListener("keydown", onKeydown);
    };
  });
</script>

<details bind:this={detailsEl} class={cn(iconSlotClass, "relative")}>
  <summary
    class={cn(
      iconButtonClass(),
      "list-none overflow-hidden [&::-webkit-details-marker]:hidden",
    )}
    aria-label={t("auth.accountMenu")}
    title={name || email}
  >
    {#if image && !imageFailed}
      <img
        src={image}
        alt=""
        referrerpolicy="no-referrer"
        class="size-9 rounded-full object-cover"
        onerror={() => (imageFailed = true)}
      />
    {:else}
      <span
        class="bg-primary text-primary-foreground flex size-9 items-center justify-center rounded-full text-sm font-semibold"
        aria-hidden="true"
      >
        {initial}
      </span>
    {/if}
  </summary>
  <div
    class="border-border bg-background absolute top-full right-0 z-50 mt-1 w-56 rounded-md border py-1 shadow-md"
  >
    <div class="border-border border-b px-3 py-2 text-sm">
      {#if name}
        <p class="truncate font-medium">{name}</p>
      {/if}
      <p class="text-muted-foreground truncate">{email}</p>
    </div>
    <ul role="list">
      <li>
        <a href="/user" class={languageSwitcherMenuLinkClass} onclick={close}>
          {t("auth.account")}
        </a>
      </li>
      <li>
        <button
          type="button"
          class={languageSwitcherMenuItemClass}
          onclick={signOut}
        >
          {t("auth.logout")}
        </button>
      </li>
    </ul>
  </div>
</details>
