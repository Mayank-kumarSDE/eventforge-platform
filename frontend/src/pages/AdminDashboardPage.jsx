import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Calendar, LogOut, Shield, Users } from 'lucide-react';
import {
  adminLogoutApi,
  getAdminOverviewApi,
  takedownEventApi,
  toggleOrgStatusApi,
} from '../api/admin.api';
import { getApiErrorMessage } from '../api/client';

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOverview = () => {
    getAdminOverviewApi()
      .then(setData)
      .catch((err) => {
        if (err?.response?.status === 401 || err?.response?.status === 403) {
          navigate('/admin/login');
          return;
        }
        setError(getApiErrorMessage(err, 'Failed to load admin overview'));
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOverview();
  }, []);

  const handleToggleOrg = async (org) => {
    try {
      await toggleOrgStatusApi(org.id, !org.is_active);
      loadOverview();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to update organization status'));
    }
  };

  const handleTakedown = async (ev) => {
    if (!window.confirm(`Take down "${ev.title}"? This will cancel the event.`)) return;
    try {
      await takedownEventApi(ev.id);
      loadOverview();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to take down event'));
    }
  };

  const handleLogout = async () => {
    await adminLogoutApi();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-slate-900 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <Shield className="h-5 w-5 text-indigo-400" />
            <span className="text-lg font-bold">EventForge Admin Panel</span>
          </div>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-sm hover:bg-slate-800"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="py-16 text-center text-sm text-slate-500">Loading platform overview...</div>
        ) : (
          data && (
            <>
              <div className="grid gap-4 sm:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <div className="flex items-center justify-between text-sm text-slate-500">
                    <span>Organizations</span>
                    <Building2 className="h-5 w-5 text-indigo-600" />
                  </div>
                  <p className="mt-2 text-3xl font-bold text-slate-900">
                    {data.stats.totalOrganizations}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <div className="flex items-center justify-between text-sm text-slate-500">
                    <span>Total Events</span>
                    <Calendar className="h-5 w-5 text-blue-600" />
                  </div>
                  <p className="mt-2 text-3xl font-bold text-slate-900">
                    {data.stats.totalEvents}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <div className="flex items-center justify-between text-sm text-slate-500">
                    <span>Published Events</span>
                    <Calendar className="h-5 w-5 text-emerald-600" />
                  </div>
                  <p className="mt-2 text-3xl font-bold text-slate-900">
                    {data.stats.publishedEvents}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <div className="flex items-center justify-between text-sm text-slate-500">
                    <span>Total Registrations</span>
                    <Users className="h-5 w-5 text-violet-600" />
                  </div>
                  <p className="mt-2 text-3xl font-bold text-slate-900">
                    {data.stats.totalRegistrations}
                  </p>
                </div>
              </div>

              {/* Organizations */}
              <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                <div className="border-b border-slate-200 px-5 py-3.5">
                  <h2 className="text-base font-bold text-slate-900">All Organizations</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                      <tr>
                        <th className="px-4 py-3">Name</th>
                        <th className="px-4 py-3">Email</th>
                        <th className="px-4 py-3">Phone</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.organizations.map((org) => (
                        <tr key={org.id}>
                          <td className="px-4 py-3 font-medium text-slate-900">{org.name}</td>
                          <td className="px-4 py-3 text-slate-600">{org.email}</td>
                          <td className="px-4 py-3 text-slate-600">{org.phone}</td>
                          <td className="px-4 py-3">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                org.is_active
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-red-100 text-red-700'
                              }`}
                            >
                              {org.is_active ? 'Active' : 'Deactivated'}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              onClick={() => handleToggleOrg(org)}
                              className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-medium hover:bg-slate-100"
                            >
                              {org.is_active ? 'Deactivate' : 'Activate'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* All Events */}
              <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                <div className="border-b border-slate-200 px-5 py-3.5">
                  <h2 className="text-base font-bold text-slate-900">All Events</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                      <tr>
                        <th className="px-4 py-3">Event</th>
                        <th className="px-4 py-3">Organization</th>
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.events.map((ev) => (
                        <tr key={ev.id}>
                          <td className="px-4 py-3 font-medium text-slate-900">{ev.title}</td>
                          <td className="px-4 py-3 text-slate-600">{ev.organization?.name}</td>
                          <td className="px-4 py-3 text-slate-600">{ev.event_date}</td>
                          <td className="px-4 py-3 capitalize">{ev.status}</td>
                          <td className="px-4 py-3 text-right">
                            {ev.status !== 'cancelled' && (
                              <button
                                onClick={() => handleTakedown(ev)}
                                className="rounded-lg border border-red-200 bg-red-50 px-3 py-1 text-xs font-medium text-red-700 hover:bg-red-100"
                              >
                                Take Down
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )
        )}
      </main>
    </div>
  );
}
