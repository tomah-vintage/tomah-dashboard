<script lang="ts">
  import type { PaginationInfo } from '$lib/utils/order-utils';

  export let paginationInfo: PaginationInfo;
</script>

<span class="text-ink-muted tabular-nums">
  {paginationInfo.startItem}–{paginationInfo.endItem} / нийт {paginationInfo.totalItems}
</span>
