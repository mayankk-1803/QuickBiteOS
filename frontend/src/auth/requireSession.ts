import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { fetchAuthServer } from './authServer';

export async function requireSession() {
  const token = (await cookies()).get('quikbite_session')?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) redirect('/login');

  const response = await fetchAuthServer('session', {
    headers: { Cookie: `quikbite_session=${token}` },
  }).catch(() => null);
  if (response?.status === 401) redirect('/login');
  if (!response?.ok) throw new Error('The authentication server is unavailable.');
  return response.json() as Promise<{ name: string; email: string }>;
}
