import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import { getWebRequest } from 'vinxi/http';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { auth } from '../../lib/auth';

const getAdminSession = createServerFn({ method: 'GET' }).handler(async () => {
  const request = getWebRequest();
  const session = await auth.api.getSession({ headers: request.headers });
  return { authenticated: !!session };
});

export const Route = createFileRoute('/admin/_layout')({
  beforeLoad: async () => {
    const { authenticated } = await getAdminSession();
    if (!authenticated) {
      throw redirect({ to: '/login' });
    }
  },
  component: AdminLayoutRoute,
});

function AdminLayoutRoute() {
  return (
    <AdminLayout>
      <Outlet />
    </AdminLayout>
  );
}
