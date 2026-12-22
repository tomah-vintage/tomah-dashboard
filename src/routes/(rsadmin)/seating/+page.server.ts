import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import type { SeatingTable } from '$lib/types/seating';
import { PUBLIC_BACKEND_URL } from '$env/static/public';
import { serverApiFetch } from '$lib/utils/api-call-for-server';

export const load: PageServerLoad = async ({ locals, ...rest }) => {
  const user = locals.user;
  const userRole = user?.role_name;

  if (userRole === 'admin') {
    throw redirect(303, '/');
  }

  try {
    const tables = await serverApiFetch<SeatingTable[]>(rest.fetch, `${PUBLIC_BACKEND_URL}/api/table/`, {
      headers: {
        'Authorization': `Bearer ${rest.cookies.get('session')}`
      }
    });
    return { tables };
  } catch (err) {
    console.error('Failed to load seating tables:', err);
    // Return an empty array or handle the error gracefully for the page
    return { tables: [] };
  }
};