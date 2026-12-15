const base = import.meta.env.VITE_API_BASE_URL || (import.meta.env.PROD ? '/api' : 'http://localhost:8080/api');

export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  const publicForm = ['/auth/login', '/auth/register'].includes(endpoint);
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token && !publicForm) headers.Authorization = 'Bearer ' + token;
  let response;
  try {
    response = await fetch(base + endpoint, { ...options, headers, signal: AbortSignal.timeout(120000) });
  } catch {
    throw new Error('Connection interrupted. Check your network and refresh before retrying.');
  }
  if (response.status === 401 && !publicForm && token === localStorage.getItem('token')) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.replace('/login?expired=1');
    throw new Error('Please sign in again.');
  }
  const data = await response.json().catch(() => null);
  if (!data) throw new Error('The API may still be starting. Wait a minute and refresh.');
  if (!response.ok) throw new Error(data.error || 'The request could not be completed. Please refresh.');
  return data;
}
