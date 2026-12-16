<script lang="ts">
  import type { SubprocessorRow } from "#lib/marketing-content.ts";
  import { useMarketingT } from "#lib/marketing-context.ts";

  interface Props {
    rows: readonly SubprocessorRow[];
  }

  let { rows }: Props = $props();

  const t = useMarketingT();
</script>

<div class="mt-6 max-w-3xl overflow-x-auto">
  <table class="w-full border-collapse text-left text-sm">
    <caption class="sr-only">{t("security.subprocessorsTitle")}</caption>
    <thead>
      <tr class="border-b">
        <th scope="col" class="py-3 pr-4 font-medium"
          >{t("security.subprocessorName")}</th
        >
        <th scope="col" class="py-3 pr-4 font-medium">
          {t("security.subprocessorPurpose")}
        </th>
        <th scope="col" class="py-3 font-medium">
          {t("security.subprocessorLocation")}
        </th>
      </tr>
    </thead>
    <tbody lang="en">
      {#each rows as row (row.name)}
        <tr class="border-b">
          <td class="py-3 pr-4">{row.name}</td>
          <td class="text-muted-foreground py-3 pr-4">{row.purpose}</td>
          <td class="text-muted-foreground py-3">{row.location}</td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>
