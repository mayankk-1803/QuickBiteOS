import { fetchAuthServer } from '@/auth/authServer';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const actions = new Map([
  ['register', 'POST'],
  ['login', 'POST'],
  ['verify', 'POST'],
  ['session', 'GET'],
  ['logout', 'POST'],
]);

type RouteContext = { params: Promise<{ action: string }> };
const noStore = { 'Cache-Control': 'no-store' };

async function forwardAuth(request: Request, { params }: RouteContext) {
  const { action } = await params;
  const method = actions.get(action);
  if (!method) {
    return Response.json({ error: 'Unknown authentication endpoint.' }, { status: 404, headers: noStore });
  }
  if (request.method !== method) {
    return Response.json({ error: 'Method not allowed.' }, {
      status: 405,
      headers: { ...noStore, Allow: method },
    });
  }

  const headers = new Headers();
  for (const name of ['content-type', 'cookie', 'sec-fetch-site']) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }

  // Stream the request so Express can enforce its JSON body size limit.
  const options: RequestInit & { duplex: 'half' } = {
    method, headers, body: request.body, duplex: 'half',
  };
  try {
    const upstream = await fetchAuthServer(action, options);
    const responseHeaders = new Headers(noStore);
    const contentType = upstream.headers.get('content-type');
    if (contentType) responseHeaders.set('Content-Type', contentType);
    for (const cookie of upstream.headers.getSetCookie()) {
      responseHeaders.append('Set-Cookie', cookie);
    }
    return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
  } catch {
    return Response.json({ error: 'The authentication server is unavailable. Please try again.' }, {
      status: 503,
      headers: noStore,
    });
  }
}

export { forwardAuth as GET, forwardAuth as POST };
