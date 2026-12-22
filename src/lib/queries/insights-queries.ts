import { createQuery } from '@tanstack/svelte-query';
import { derived, readable, type Readable } from 'svelte/store';
import { apiFetch } from '$lib/utils/api';
import { PUBLIC_BACKEND_URL } from '$env/static/public';
import type { RestaurantInsights, PlatformInsights, InsightsFilters } from '$lib/types/insights';

/** Pass a store to refetch when the filters change (e.g. the dashboard period switch). */
export function createGetInsightsQuery(filters: InsightsFilters | Readable<InsightsFilters> = {}) {
  const store = 'subscribe' in filters ? filters : readable(filters);

  return createQuery(
    derived(store, (f) => {
      const queryParams = new URLSearchParams();
      if (f.days) queryParams.append('days', f.days.toString());
      const url = `${PUBLIC_BACKEND_URL}/api/insights/${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
      return {
        queryKey: ['insights', f],
        queryFn: () => apiFetch<RestaurantInsights | PlatformInsights>(url),
        staleTime: 5 * 60 * 1000, // 5 minutes
        refetchInterval: 5 * 60 * 1000 // Auto-refresh every 5 minutes
      };
    })
  );
}
