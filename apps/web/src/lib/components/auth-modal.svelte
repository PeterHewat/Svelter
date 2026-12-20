<script lang="ts">
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import {
    Button,
    FingerprintIcon,
    GoogleIcon,
    Modal,
    SubmitButton,
  } from "@repo/ui-svelte";
  import { cn } from "@repo/utils";
  import { focusRing } from "@repo/utils/focus";
  import { safeSessionGet, safeSessionSet } from "@repo/utils/storage";

  import {
    type AuthActionError,
    authClient,
    emailOtp,
    isGoogleAuthConfigured,
    isPasskeyAvailable,
    passkeys,
    promptGoogleOneTap,
  } from "#lib/auth-client.ts";
  import {
    type AuthErrorKey,
    authErrorKey,
    isEmailNotVerified,
  } from "#lib/auth-errors.ts";
  import {
    hasAuthLoginParam,
    urlWithoutAuthLoginParam,
  } from "#lib/auth-routes.ts";
  import {
    authModal,
    closeAuthModal,
    openAuthModal,
  } from "#lib/auth-ui.svelte.ts";
  import { useTranslation } from "#lib/i18n.ts";
  import { isPasskeyCeremonyCancelled } from "#lib/passkey.ts";
  import { safeRedirectPath } from "#lib/safe-redirect.ts";
  import { useAuthSession } from "#lib/use-auth-session.svelte.ts";

  type View = "sign-in" | "sign-up" | "verify" | "forgot" | "reset";

  const ONE_TAP_TRIED_KEY = "svelter:google-one-tap-tried";
  const inputClass = cn(
    "border-border bg-background w-full rounded-md border px-3 py-2",
    focusRing,
  );
  const linkClass = cn("text-primary font-medium underline", focusRing);

  const { t } = useTranslation();
  const session = useAuthSession();

  let view = $state<View>("sign-in");
  let name = $state("");
  let email = $state("");
  let password = $state("");
  let code = $state("");
  let pending = $state(false);
  let errorKey = $state<AuthErrorKey | null>(null);
  let notice = $state<string | null>(null);
  /** The passkey button shows once the server confirms passkeys work here. */
  let passkeysHere = $state(false);

  const titles: Record<View, string> = $derived({
    "sign-in": t("auth.signInTitle"),
    "sign-up": t("auth.signUpTitle"),
    verify: t("auth.verifyTitle"),
    forgot: t("auth.forgotTitle"),
    reset: t("auth.resetTitle"),
  });

  function show(next: View): void {
    view = next;
    errorKey = null;
    notice = null;
    code = "";
  }

  function fail(error: AuthActionError | null): void {
    errorKey = authErrorKey(error);
  }

  /** Path to land on after sign-in: the queued redirect, else the current page. */
  function redirectPath(): string {
    return (
      safeRedirectPath(authModal.redirectTo) ??
      page.url.pathname + page.url.search
    );
  }

  function finishSignIn(): void {
    const target = safeRedirectPath(authModal.redirectTo);
    authClient.updateSession();
    closeAuthModal();
    if (target && target !== page.url.pathname + page.url.search) {
      void goto(target);
    }
  }

  async function run(action: () => Promise<void>): Promise<void> {
    pending = true;
    errorKey = null;
    notice = null;
    try {
      await action();
    } catch {
      errorKey = "generic";
    } finally {
      pending = false;
    }
  }

  async function sendVerificationCode(): Promise<boolean> {
    const { error } = await emailOtp.sendVerificationOtp({
      email,
      type: "email-verification",
    });
    if (error) {
      fail(error);
      return false;
    }
    return true;
  }

  function onSignIn(event: SubmitEvent): void {
    event.preventDefault();
    void run(async () => {
      const { error } = await authClient.signIn.email({ email, password });
      if (!error) return finishSignIn();
      if (isEmailNotVerified(error)) {
        if (await sendVerificationCode()) show("verify");
        return;
      }
      fail(error);
    });
  }

  function onSignUp(event: SubmitEvent): void {
    event.preventDefault();
    void run(async () => {
      const { error } = await authClient.signUp.email({
        name: name.trim() || email.split("@")[0] || email,
        email,
        password,
      });
      if (error) return fail(error);
      show("verify");
    });
  }

  function onVerify(event: SubmitEvent): void {
    event.preventDefault();
    void run(async () => {
      const { error } = await emailOtp.verifyEmail({ email, otp: code.trim() });
      if (error) return fail(error);
      finishSignIn();
    });
  }

  function onResend(): void {
    void run(async () => {
      if (await sendVerificationCode()) notice = t("auth.codeSent");
    });
  }

  function onForgot(event: SubmitEvent): void {
    event.preventDefault();
    void run(async () => {
      const { error } = await emailOtp.requestPasswordReset({ email });
      if (error) return fail(error);
      show("reset");
    });
  }

  function onReset(event: SubmitEvent): void {
    event.preventDefault();
    void run(async () => {
      const { error } = await emailOtp.resetPassword({
        email,
        otp: code.trim(),
        password,
      });
      if (error) return fail(error);
      const signIn = await authClient.signIn.email({ email, password });
      if (signIn.error) {
        show("sign-in");
        return fail(signIn.error);
      }
      finishSignIn();
    });
  }

  function onGoogle(): void {
    void run(async () => {
      const origin = page.url.origin;
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: `${origin}${redirectPath()}`,
        errorCallbackURL: `${origin}${page.url.pathname}`,
      });
      if (error) fail(error);
    });
  }

  function onPasskey(): void {
    void run(async () => {
      const { error } = await passkeys.signIn();
      if (!error) finishSignIn();
      // Dismissing the system sheet is a choice, not a failure.
      else if (!isPasskeyCeremonyCancelled(error.code)) fail(error);
    });
  }

  $effect(() => {
    if (!authModal.open || passkeysHere) return;
    void isPasskeyAvailable().then((available) => {
      passkeysHere = available;
    });
  });

  // `/login`, `?auth=login` and protected routes ask for the dialog.
  $effect(() => {
    if (!hasAuthLoginParam(page.url.searchParams)) return;
    const redirect = page.url.searchParams.get("redirect") ?? undefined;
    const cleaned = urlWithoutAuthLoginParam(page.url);
    if (cleaned) void goto(cleaned, { replace: true, reset: false });
    if (!session.data) openAuthModal(redirect);
  });

  // Reset the form whenever the dialog opens.
  $effect(() => {
    if (!authModal.open) return;
    if (session.data?.session) {
      finishSignIn();
      return;
    }
    show(authModal.view);
    password = "";
  });

  // Offer Google One Tap once per tab when the dialog opens.
  $effect(() => {
    if (!authModal.open || !isGoogleAuthConfigured) return;
    if (safeSessionGet(ONE_TAP_TRIED_KEY) === "1") return;
    safeSessionSet(ONE_TAP_TRIED_KEY, "1");
    void promptGoogleOneTap(finishSignIn);
  });
</script>

<Modal
  open={authModal.open}
  title={titles[view]}
  dismissible={!pending}
  onClose={closeAuthModal}
>
  {#if view === "sign-in" || view === "sign-up"}
    {#if isGoogleAuthConfigured || (view === "sign-in" && passkeysHere)}
      <div class="flex flex-col gap-2">
        {#if isGoogleAuthConfigured}
          <Button
            type="button"
            variant="secondary"
            class="w-full gap-2"
            disabled={pending}
            onclick={onGoogle}
          >
            <GoogleIcon />
            {t("auth.google")}
          </Button>
        {/if}
        {#if view === "sign-in" && passkeysHere}
          <Button
            type="button"
            variant="secondary"
            class="w-full gap-2"
            disabled={pending}
            onclick={onPasskey}
          >
            <FingerprintIcon />
            {t("auth.passkey")}
          </Button>
        {/if}
      </div>
      <p
        class="text-muted-foreground my-4 text-center text-sm"
        aria-hidden="true"
      >
        {t("auth.or")}
      </p>
    {/if}

    <form
      class="flex flex-col gap-3"
      onsubmit={view === "sign-in" ? onSignIn : onSignUp}
    >
      {#if view === "sign-up"}
        <label class="flex flex-col gap-1 text-sm">
          {t("auth.name")}
          <input
            class={inputClass}
            name="name"
            autocomplete="name"
            maxlength={100}
            bind:value={name}
          />
        </label>
      {/if}
      <label class="flex flex-col gap-1 text-sm">
        {t("auth.email")}
        <input
          class={inputClass}
          name="email"
          type="email"
          autocomplete="email"
          required
          bind:value={email}
        />
      </label>
      <label class="flex flex-col gap-1 text-sm">
        {t("auth.password")}
        <input
          class={inputClass}
          name="password"
          type="password"
          autocomplete={view === "sign-in"
            ? "current-password"
            : "new-password"}
          minlength={8}
          maxlength={128}
          required
          bind:value={password}
        />
        {#if view === "sign-up"}
          <span class="text-muted-foreground text-xs">
            {t("auth.passwordHint")}
          </span>
        {/if}
      </label>
      {#if view === "sign-in"}
        <button
          type="button"
          class={cn(linkClass, "self-start text-sm")}
          onclick={() => show("forgot")}
        >
          {t("auth.forgotPassword")}
        </button>
      {/if}
      {@render feedback()}
      <SubmitButton {pending} pendingLabel={t("auth.pending")}>
        {view === "sign-in" ? t("auth.login") : t("auth.signUp")}
      </SubmitButton>
    </form>

    <p class="text-muted-foreground mt-4 text-center text-sm">
      {view === "sign-in" ? t("auth.noAccount") : t("auth.hasAccount")}
      <button
        type="button"
        class={linkClass}
        onclick={() => show(view === "sign-in" ? "sign-up" : "sign-in")}
      >
        {view === "sign-in" ? t("auth.signUp") : t("auth.login")}
      </button>
    </p>
  {:else if view === "verify" || view === "reset"}
    <form
      class="flex flex-col gap-3"
      onsubmit={view === "verify" ? onVerify : onReset}
    >
      <p class="text-muted-foreground text-sm">
        {view === "verify"
          ? t("auth.verifyBody", { email })
          : t("auth.resetBody", { email })}
      </p>
      <label class="flex flex-col gap-1 text-sm">
        {t("auth.code")}
        <input
          class={cn(inputClass, "tracking-widest")}
          name="code"
          inputmode="numeric"
          autocomplete="one-time-code"
          pattern="[0-9]*"
          maxlength={10}
          required
          bind:value={code}
        />
      </label>
      {#if view === "reset"}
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
            bind:value={password}
          />
          <span class="text-muted-foreground text-xs">
            {t("auth.passwordHint")}
          </span>
        </label>
      {/if}
      {@render feedback()}
      <SubmitButton {pending} pendingLabel={t("auth.pending")}>
        {view === "verify" ? t("auth.verifySubmit") : t("auth.resetSubmit")}
      </SubmitButton>
      {#if view === "verify"}
        <button
          type="button"
          class={cn(linkClass, "self-center text-sm")}
          disabled={pending}
          onclick={onResend}
        >
          {t("auth.resendCode")}
        </button>
      {/if}
    </form>
    {@render backToSignIn()}
  {:else}
    <form class="flex flex-col gap-3" onsubmit={onForgot}>
      <p class="text-muted-foreground text-sm">{t("auth.forgotBody")}</p>
      <label class="flex flex-col gap-1 text-sm">
        {t("auth.email")}
        <input
          class={inputClass}
          name="email"
          type="email"
          autocomplete="email"
          required
          bind:value={email}
        />
      </label>
      {@render feedback()}
      <SubmitButton {pending} pendingLabel={t("auth.pending")}>
        {t("auth.sendCode")}
      </SubmitButton>
    </form>
    {@render backToSignIn()}
  {/if}
</Modal>

{#snippet feedback()}
  {#if errorKey}
    <p class="text-destructive text-sm" role="alert">
      {t(`auth.errors.${errorKey}`)}
    </p>
  {:else if notice}
    <p class="text-muted-foreground text-sm" role="status">{notice}</p>
  {/if}
{/snippet}

{#snippet backToSignIn()}
  <p class="mt-4 text-center text-sm">
    <button type="button" class={linkClass} onclick={() => show("sign-in")}>
      {t("auth.backToSignIn")}
    </button>
  </p>
{/snippet}
