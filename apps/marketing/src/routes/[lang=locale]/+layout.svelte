<script lang="ts">
  import "../../app.css";
  import {
    CF_ANALYTICS_SCRIPT_URL,
    cloudflareAnalyticsToken,
    cloudflareBeaconConfig,
  } from "@repo/config/web-analytics";

  import MarketingFooter from "#lib/components/marketing-footer.svelte";
  import MarketingLocaleProvider from "#lib/components/marketing-locale-provider.svelte";
  import MarketingNav from "#lib/components/marketing-nav.svelte";
  import { type Locale, MARKETING_LOCALES } from "#lib/i18n.ts";
  import { switchLocalePath } from "#lib/locale-path.ts";
  import { productAppOriginMetaContent } from "#lib/product-links.ts";

  let { data, children } = $props();

  const lang = $derived(data.lang as Locale);
  const bakedProductOrigin = productAppOriginMetaContent();
  /** Cloudflare Web Analytics (cookieless page views) when the build sets a token. */
  const analyticsToken = cloudflareAnalyticsToken(
    import.meta.env.PUBLIC_CF_ANALYTICS_TOKEN,
  );
</script>

<svelte:head>
  <link rel="icon" href="/favicon.ico" sizes="any" />
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
  {#if bakedProductOrigin}
    <meta name="product-app-origin" content={bakedProductOrigin} />
  {/if}
  <link rel="canonical" href="{data.origin}{data.pathname}" />
  {#each MARKETING_LOCALES as locale (locale)}
    <link
      rel="alternate"
      hreflang={locale}
      href="{data.origin}{switchLocalePath(data.pathname, locale)}"
    />
  {/each}
  <link
    rel="alternate"
    hreflang="x-default"
    href="{data.origin}{switchLocalePath(data.pathname, 'en')}"
  />
  {#if analyticsToken}
    <script
      defer
      src={CF_ANALYTICS_SCRIPT_URL}
      data-cf-beacon={cloudflareBeaconConfig(analyticsToken)}
    ></script>
  {/if}
</svelte:head>

<MarketingLocaleProvider {lang}>
  <div class="flex min-h-screen flex-col">
    <MarketingNav pathname={data.pathname} />
    <main class="flex-1 pt-20">
      {@render children()}
    </main>
    <MarketingFooter />
  </div>
</MarketingLocaleProvider>
