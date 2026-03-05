import { createServerFileRoute } from '@tanstack/start/server';
import { auth } from '../../../lib/auth';

export const ServerRoute = createServerFileRoute('/api/auth/$').methods({
  GET: async ({ request }) => {
    return auth.handler(request);
  },
  POST: async ({ request }) => {
    return auth.handler(request);
  },
});
