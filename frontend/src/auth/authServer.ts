export async function fetchAuthServer(action: string, options: RequestInit = {}) {
  const origin = process.env.AUTH_SERVER_URL;
  if (!origin) throw new Error('Set AUTH_SERVER_URL in the frontend environment.');
  return fetch(new URL(`/api/auth/${action}`, origin), {
    ...options,
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(20_000),
  });
}
