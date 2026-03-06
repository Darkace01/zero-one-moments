import { auth } from './auth';

/**
 * Returns the authenticated Better Auth session or null.
 * Use this in server API routes to guard admin endpoints.
 */
export async function getAdminSession(request: Request) {
  return auth.api.getSession({ headers: request.headers });
}

/** Convenience – returns a 401 JSON Response. */
export function unauthorizedResponse() {
  return Response.json({ error: 'Unauthorized' }, { status: 401 });
}
