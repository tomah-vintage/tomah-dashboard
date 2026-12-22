import { createQuery, createMutation, useQueryClient } from '@tanstack/svelte-query';
import { apiFetch } from '$lib/utils/api';
import { PUBLIC_BACKEND_URL } from '$env/static/public';
import { derived, readable, type Readable } from 'svelte/store';
import type { Order, OrderListResponse, OrderFilters, OrderStatus, DateRange } from '$lib/types/order';

export function ordersUrl(filters: OrderFilters = {}) {
	const queryParams = new URLSearchParams();
	for (const [key, value] of Object.entries(filters)) {
		if (value !== undefined && value !== null && value !== '') queryParams.append(key, String(value));
	}
	const qs = queryParams.toString();
	return `${PUBLIC_BACKEND_URL}/api/order/${qs ? '?' + qs : ''}`;
}

export function createGetOrdersQuery(filters: OrderFilters | Readable<OrderFilters> = {}, refetchInterval?: number) {
	const store = 'subscribe' in filters ? filters : readable(filters);
	return createQuery(
		derived(store, (f) => ({
			queryKey: ['orders', f],
			queryFn: () => apiFetch<OrderListResponse>(ordersUrl(f)),
			refetchInterval
		}))
	);
}

export function createGetOrderQuery(orderId: string) {
	return createQuery({
		queryKey: ['orders', orderId],
		queryFn: (): Promise<Order> => apiFetch(`${PUBLIC_BACKEND_URL}/api/order/${orderId}/`, {}),
		enabled: !!orderId
	});
}

export function createUpdateOrderStatusMutation() {
	const queryClient = useQueryClient();
	
	return createMutation({
		mutationFn: (data: { id: string; status: OrderStatus }) =>
			apiFetch(`${PUBLIC_BACKEND_URL}/api/order/${data.id}/`, {
				method: 'PATCH',
				body: JSON.stringify({ order_status: data.status })
			}),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['orders'] });
		}
	});
}

export function createCancelOrderMutation() {
	const queryClient = useQueryClient();
	
	return createMutation({
		mutationFn: (orderId: string) =>
			apiFetch(`${PUBLIC_BACKEND_URL}/api/order/${orderId}/`, {
				method: 'PATCH',
				body: JSON.stringify({ order_status: 'CANCELLED' })
			}),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['orders'] });
		}
	});
}