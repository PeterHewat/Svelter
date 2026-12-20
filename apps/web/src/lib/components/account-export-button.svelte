<script lang="ts">
  import { api } from "@convex/api";
  import { Button, DownloadIcon } from "@repo/ui-svelte";
  import { useConvexClient } from "convex-svelte";

  import {
    accountExportFileName,
    buildAccountExport,
    downloadJson,
  } from "#lib/account-export.ts";
  import { useTranslation } from "#lib/i18n.ts";

  const { t } = useTranslation();
  const client = useConvexClient();

  let pending = $state(false);
  let failed = $state(false);

  /** Reads the caller's Convex data and saves it as one JSON file. */
  async function exportData(): Promise<void> {
    if (pending) return;
    pending = true;
    failed = false;
    try {
      const exportedAt = new Date();
      const data = await client.query(api.accountExport.exportData, {});
      downloadJson(
        buildAccountExport(data, exportedAt),
        accountExportFileName(exportedAt),
      );
    } catch {
      failed = true;
    } finally {
      pending = false;
    }
  }
</script>

<section class="border-border mt-8 border-t pt-6">
  <h2 class="text-sm font-medium">{t("user.exportData")}</h2>
  <p class="text-muted-foreground mt-1 text-sm">{t("user.exportDataHint")}</p>
  <Button
    type="button"
    variant="secondary"
    class="mt-3 gap-2"
    isLoading={pending}
    onclick={() => void exportData()}
  >
    <DownloadIcon class="h-4 w-4" />
    {pending ? t("user.exportDataPending") : t("user.exportData")}
  </Button>
  {#if failed}
    <p class="text-destructive mt-2 text-sm" role="alert">
      {t("user.exportDataFailed")}
    </p>
  {/if}
</section>
