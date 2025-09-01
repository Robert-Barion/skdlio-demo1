import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, url }) => {
  // Validate tab parameter if present
  const tab = url.searchParams.get('tab');
  const validTabs = ['details', 'costCentres', 'schedule', 'availability', 'qualifications'];
  
  if (tab && !validTabs.includes(tab)) {
    // Redirect to default tab if invalid tab is provided
    const newUrl = new URL(url);
    newUrl.searchParams.delete('tab');
    return {
      status: 302,
      redirect: newUrl.toString()
    };
  }

  return {
    employeeId: params.id,
    tab: tab || 'details'
  };
}; 