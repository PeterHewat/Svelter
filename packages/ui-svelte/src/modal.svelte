<script lang="ts">
  import { cn } from "@repo/utils";
  import type { Snippet } from "svelte";

  /**
   * Modal dialog on the native `<dialog>` element opened with `showModal()`:
   * the rest of the page is inert, focus stays inside, Escape closes only the
   * topmost dialog, and focus returns to where it was when the dialog closes.
   */
  interface Props {
    open?: boolean;
    /** Accessible name when no visible title is rendered (translated by the caller). */
    ariaLabel?: string;
    /** Id of an element inside children that labels the dialog. */
    labelledBy?: string;
    title?: string;
    class?: string;
    /**
     * When false, Escape and clicks outside do not call {@link onClose}.
     * Use while an async action (e.g. OAuth redirect) must finish uninterrupted.
     */
    dismissible?: boolean;
    /** Extra `backdrop:` classes for the dimmed page behind (e.g. `backdrop:backdrop-blur-sm`). */
    backdropClass?: string;
    onClose?: () => void;
    children?: Snippet;
  }

  let {
    open = false,
    ariaLabel,
    labelledBy,
    title,
    class: className,
    dismissible = true,
    backdropClass,
    onClose,
    children,
  }: Props = $props();

  const titleId = $props.id();
  let dialog: HTMLDialogElement;

  $effect(() => {
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  });

  /** Escape fires `cancel`; the parent decides whether the dialog closes. */
  function onCancel(event: Event): void {
    event.preventDefault();
    if (dismissible) onClose?.();
  }

  /** A click on the dialog element itself is a click outside the panel. */
  function onClick(event: MouseEvent): void {
    if (event.target === dialog && dismissible) onClose?.();
  }
</script>

<dialog
  bind:this={dialog}
  aria-labelledby={title ? titleId : labelledBy}
  aria-label={title || labelledBy ? undefined : ariaLabel}
  class={cn(
    // pointer-events-auto: the top layer still inherits CSS from DOM
    // ancestors, so a modal mounted in a pointer-events-none header stays clickable.
    "pointer-events-auto m-0 h-full max-h-none w-full max-w-none items-center justify-center bg-transparent p-4 open:flex",
    "backdrop:bg-black/50",
    backdropClass,
  )}
  oncancel={onCancel}
  onclick={onClick}
>
  {#if open}
    <div
      class={cn(
        "bg-background border-border text-foreground relative w-full max-w-sm rounded-lg border p-6 shadow-lg",
        className,
      )}
    >
      {#if title}
        <h2 id={titleId} class="mb-6 text-2xl font-bold">{title}</h2>
      {/if}
      {#if children}
        {@render children()}
      {/if}
    </div>
  {/if}
</dialog>
