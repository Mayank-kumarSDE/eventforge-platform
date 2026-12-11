import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  ExternalLink,
  MapPin,
  Plus,
  Settings,
  Ticket,
  Users,
} from 'lucide-react';
import { getApiErrorMessage } from '../api/client';
import { getDashboardApi } from '../api/events.api';
import Navbar from '../components/Navbar';

const STATUS_BADGES = {
  draft: 'bg-amber-100 text-amber-800',
  published: 'bg-emerald-100 text-emerald-800',
  closed: 'bg-slate-200 text-slate-700',
  cancelled: 'bg-red-100 text-red-700',
};

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [activeTab, setActiveTab] = useState('upcoming');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getDashboardApi()
      .then(setData)
      .catch((err) => setError(getApiErrorMessage(err, 'Failed to load dashboard')))
      .finally(() => setLoading(false));
  }, []);

  const eventsList =
    activeTab === 'upcoming' ? data?.upcomingEvents || [] : data?.pastEvents || [];

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Organization Dashboard</h1>
            <p className="mt-1 text-sm text-slate-500">
              Overview of your events, landing pages, and registrations
            </p>
          </div>
          <Link
            to="/events/new"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Create New Event
          </Link>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white"
              />
            ))}
          </div>
        ) : (
          <>
            <div className="mb-8 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-500">Total Events</span>
                  <Calendar className="h-5 w-5 text-indigo-600" />
                </div>
                <p className="mt-2 text-3xl font-bold text-slate-900">
                  {data?.stats?.totalEvents ?? 0}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-500">Active (Published)</span>
                  <Ticket className="h-5 w-5 text-emerald-600" />
                </div>
                <p className="mt-2 text-3xl font-bold text-slate-900">
                  {data?.stats?.activeEvents ?? 0}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-500">Total Registrations</span>
                  <Users className="h-5 w-5 text-violet-600" />
                </div>
                <p className="mt-2 text-3xl font-bold text-slate-900">
                  {data?.stats?.totalRegistrations ?? 0}
                </p>
              </div>
            </div>

            <div className="grid gap-8 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <div className="rounded-xl border border-slate-200 bg-white shadow-2xs">
                  <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
                    <div className="flex gap-2">
                      <button
                        onClick={() => setActiveTab('upcoming')}
                        className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                          activeTab === 'upcoming'
                            ? 'bg-indigo-50 text-indigo-700'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        Upcoming Events ({data?.upcomingEvents?.length ?? 0})
                      </button>
                      <button
                        onClick={() => setActiveTab('past')}
                        className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                          activeTab === 'past'
                            ? 'bg-indigo-50 text-indigo-700'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        Past Events ({data?.pastEvents?.length ?? 0})
                      </button>
                    </div>
                  </div>

                  {eventsList.length === 0 ? (
                    <div className="p-10 text-center">
                      <p className="text-sm text-slate-500">
                        No {activeTab} events found.
                      </p>
                      {activeTab === 'upcoming' && (
                        <Link
                          to="/events/new"
                          className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:underline"
                        >
                          <Plus className="h-4 w-4" />
                          Create your first event
                        </Link>
                      )}
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {eventsList.map((ev) => (
                        <div
                          key={ev.id}
                          className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                        >
                          <div className="flex min-w-0 items-center gap-3.5">
                            {ev.logo_url && (
                              <img
                                src={ev.logo_url}
                                alt={ev.title}
                                className="h-12 w-12 shrink-0 rounded-xl border border-slate-200 object-cover"
                              />
                            )}
                            <div className="min-w-0">
                              <div className="flex items-center gap-2.5">
                                <h3 className="truncate text-base font-semibold text-slate-900">
                                  {ev.title}
                                </h3>
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                                    STATUS_BADGES[ev.status] || 'bg-slate-100 text-slate-700'
                                  }`}
                                >
                                  {ev.status}
                                </span>
                              </div>
                              <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                                <span className="inline-flex items-center gap-1">
                                  <Calendar className="h-3.5 w-3.5" />
                                  {ev.event_date} • {ev.start_time?.slice(0, 5)}
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <MapPin className="h-3.5 w-3.5" />
                                  {ev.mode === 'online' ? 'Online' : ev.venue}
                                </span>
                                <span className="inline-flex items-center gap-1 font-medium text-indigo-600">
                                  <Users className="h-3.5 w-3.5" />
                                  {ev.registrations_count ?? 0}
                                  {ev.total_capacity ? ` / ${ev.total_capacity}` : ''} registered
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap shrink-0 items-center gap-2">
                            {(ev.status === 'published' || ev.status === 'closed') && (
                              <Link
                                to={`/event/${ev.slug}`}
                                target="_blank"
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                                Public Page
                              </Link>
                            )}
                            <Link
                              to={`/events/${ev.id}/manage?tab=participants`}
                              className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
                            >
                              <Users className="h-3.5 w-3.5" />
                              Participants &amp; Stats
                            </Link>
                            <Link
                              to={`/events/${ev.id}/manage`}
                              className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
                            >
                              <Settings className="h-3.5 w-3.5" />
                              Manage &amp; Build
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <div className="rounded-xl border border-slate-200 bg-white shadow-2xs">
                  <div className="border-b border-slate-200 px-5 py-3.5">
                    <h2 className="text-sm font-semibold text-slate-900">
                      Recent Registrations
                    </h2>
                  </div>
                  {!data?.recentRegistrations?.length ? (
                    <div className="p-8 text-center text-sm text-slate-500">
                      No registrations yet. Publish an event and share its link!
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {data.recentRegistrations.map((reg) => (
                        <div key={reg.id} className="px-5 py-3.5">
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-medium text-slate-900">
                              {reg.participant_name}
                            </p>
                            <span className="rounded bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                              {reg.registration_code}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {reg.participant_email}
                          </p>
                          <p className="mt-1 text-xs text-slate-600">
                            {reg.event?.title} •{' '}
                            <span className="font-medium">{reg.ticketCategory?.name}</span>
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
