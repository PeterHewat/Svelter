import type { Component } from "svelte";

import {
  markAuthLoadRequested,
  shouldEagerLoadAuth,
} from "#lib/auth-session-hint.ts";

export type AuthLoadStatus = "idle" | "loading" | "ready";

export type AuthShellComponent = Component<{
  children: import("svelte").Snippet;
}>;

export const authLoad = $state({
  status: "idle" as AuthLoadStatus,
  requested: false,
});

let authShellModule: AuthShellComponent | null = null;

/**
 * Begin loading the lazy auth shell (Convex client, Better Auth and the sign-in dialog).
 */
export function requestAuthLoad(): void {
  if (authLoad.status === "ready") return;
  markAuthLoadRequested();
  authLoad.requested = true;
  if (authLoad.status === "idle") {
    authLoad.status = "loading";
  }
}

/**
 * On first client mount, load auth eagerly when a session or OAuth return exists.
 */
export function initAuthLoad(): void {
  if (shouldEagerLoadAuth()) {
    requestAuthLoad();
  }
}

/**
 * @param component - Resolved auth shell default export
 */
export function setAuthShellModule(component: AuthShellComponent): void {
  authShellModule = component;
  authLoad.status = "ready";
}

/**
 * Auth shell component after the lazy loader resolves.
 */
export function getAuthShell(): AuthShellComponent | null {
  return authShellModule;
}
