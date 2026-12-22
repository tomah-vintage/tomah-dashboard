import { createQuery, createMutation, useQueryClient } from '@tanstack/svelte-query';
import type { SeatingTable } from '$lib/types/seating';
import { apiFetch } from '$lib/utils/api';
import { PUBLIC_BACKEND_URL } from '$env/static/public';
import toast from 'svelte-french-toast';

export const createGetTablesQuery = (initialData?: SeatingTable[]) =>
	createQuery<SeatingTable[], Error>({
		queryKey: ['tables'],
		queryFn: () => apiFetch<SeatingTable[]>(`${PUBLIC_BACKEND_URL}/api/table/`),
		initialData: initialData,
		staleTime: 5 * 60 * 1000, // Consider data fresh for 5 minutes
		gcTime: 10 * 60 * 1000 // Keep in cache for 10 minutes
	});

export const createAddTableMutation = () => {
	const queryClient = useQueryClient();
	return createMutation<SeatingTable, Error, Omit<SeatingTable, 'id'>>({
		mutationFn: (newTable) =>
			apiFetch<SeatingTable>(`${PUBLIC_BACKEND_URL}/api/table/`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(newTable)
			}),
		onSuccess: () => {
			toast.success('Ширээ нэмэгдлээ');
			queryClient.invalidateQueries({ queryKey: ['tables'] });
		},
		onError: (error) => {
			toast.error(`Ширээ нэмж чадсангүй: ${error.message}`);
		}
	});
};

export const createUpdateTableMutation = () => {
	const queryClient = useQueryClient();
	return createMutation<SeatingTable, Error, SeatingTable>({
		mutationFn: (table) =>
			apiFetch<SeatingTable>(`${PUBLIC_BACKEND_URL}/api/table/${table.id}/`, {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(table)
			}),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['tables'] });
		},
		onError: (error) => {
			toast.error(`Ширээ хадгалж чадсангүй: ${error.message}`);
		}
	});
};

export const createDeleteTableMutation = () => {
	const queryClient = useQueryClient();
	return createMutation<void, Error, string>({
		mutationFn: (tableId) =>
			apiFetch<void>(`${PUBLIC_BACKEND_URL}/api/table/${tableId}/`, {
				method: 'DELETE'
			}),
		onSuccess: () => {
			toast.success('Ширээ устгагдлаа');
			queryClient.invalidateQueries({ queryKey: ['tables'] });
		},
		onError: (error) => {
			toast.error(`Ширээ устгаж чадсангүй: ${error.message}`);
		}
	});
};
