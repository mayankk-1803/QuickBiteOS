export async function fetchAuthServer(action: string, options: RequestInit = {}) {
  const origin = process.env.BACKEND_URL;
  if (!origin) throw new Error('Set BACKEND_URL in the frontend environment.');
  return fetch(new URL(`/api/auth/${action}`, origin), {
    ...options,
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(20_000),
  });
}
