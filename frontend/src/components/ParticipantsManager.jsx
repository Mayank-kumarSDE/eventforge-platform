import { useEffect, useState } from 'react';
import { Download, Eye, Search, Ticket, Users, X } from 'lucide-react';
import { getApiErrorMessage } from '../api/client';
import {
  exportEventRegistrationsCsvApi,
  getEventAnalyticsApi,
  getEventRegistrationsApi,
} from '../api/events.api';

export default function ParticipantsManager({ eventId }) {
  const [analytics, setAnalytics] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [formFields, setFormFields] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [filters, setFilters] = useState({
    search: '',
    ticket_category_id: '',
    start_date: '',
    end_date: '',
  });
  const [selectedParticipant, setSelectedParticipant] = useState(null);
  const [exporting, setExporting] = useState(false);

  const buildQueryParams = () => {
    const params = {};
    if (filters.search.trim()) params.search = filters.search.trim();
    if (filters.ticket_category_id) params.ticket_category_id = filters.ticket_category_id;
    if (filters.start_date) params.start_date = filters.start_date;
    if (filters.end_date) params.end_date = filters.end_date;
    return params;
  };

  const loadData = async () => {
    setError('');
    setLoading(true);
    try {
      const [statsData, regData] = await Promise.all([
        getEventAnalyticsApi(eventId),
        getEventRegistrationsApi(eventId, buildQueryParams()),
      ]);
      setAnalytics(statsData);
      setRegistrations(regData.registrations || []);
      setFormFields(regData.form_fields || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load participants'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [eventId]);

  const handleApplyFilters = (e) => {
    e.preventDefault();
    loadData();
  };

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const blob = await exportEventRegistrationsCsvApi(eventId, buildQueryParams());
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `event-${eventId}-participants.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to export CSV'));
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Per-event stats */}
      {analytics && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between text-sm text-slate-500">
                <span>Total Registrations</span>
                <Users className="h-5 w-5 text-indigo-600" />
              </div>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                {analytics.total_registrations}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between text-sm text-slate-500">
                <span>Seats Remaining</span>
                <Ticket className="h-5 w-5 text-emerald-600" />
              </div>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                {analytics.total_remaining_seats}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between text-sm text-slate-500">
                <span>Ticket Categories</span>
                <Ticket className="h-5 w-5 text-violet-600" />
              </div>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                {analytics.per_ticket_stats.length}
              </p>
            </div>
          </div>

          {analytics.per_ticket_stats.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="mb-3 text-sm font-semibold text-slate-900">
                Registrations per Ticket Category
              </h3>
              <div className="grid gap-3 sm:grid-cols-3">
                {analytics.per_ticket_stats.map((cat) => {
                  const pct = cat.quantity > 0 ? Math.min(100, Math.round((cat.registered_count / cat.quantity) * 100)) : 0;
                  return (
                    <div key={cat.id} className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                      <div className="flex items-center justify-between text-sm font-medium">
                        <span>{cat.name}</span>
                        <span className="text-indigo-700">
                          {cat.registered_count} / {cat.quantity}
                        </span>
                      </div>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                        <div
                          className="h-full rounded-full bg-indigo-600"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {cat.remaining_seats} seats remaining
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Search, Filter & CSV Export */}
      <form
        onSubmit={handleApplyFilters}
        className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4"
      >
        <div className="min-w-[200px] flex-1">
          <label className="mb-1 block text-xs font-medium text-slate-600">
            Search Participant
          </label>
          <div className="relative">
            <Search className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              placeholder="Name, email, phone, or Reg ID"
              className="w-full rounded-lg border border-slate-300 py-2 pr-3 pl-9 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            Ticket Category
          </label>
          <select
            value={filters.ticket_category_id}
            onChange={(e) => setFilters({ ...filters, ticket_category_id: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">All Categories</option>
            {(analytics?.per_ticket_stats || []).map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            From Date
          </label>
          <input
            type="date"
            value={filters.start_date}
            onChange={(e) => setFilters({ ...filters, start_date: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            To Date
          </label>
          <input
            type="date"
            value={filters.end_date}
            onChange={(e) => setFilters({ ...filters, end_date: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <button
          type="submit"
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          Apply Filters
        </button>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={exporting}
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
        >
          <Download className="h-4 w-4" />
          {exporting ? 'Exporting...' : 'Export CSV'}
        </button>
      </form>

      {/* Participants Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading participants...</div>
        ) : registrations.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No participants match the current filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3">Reg ID</th>
                  <th className="px-4 py-3">Participant</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Ticket Pass</th>
                  <th className="px-4 py-3">Registered On</th>
                  <th className="px-4 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {registrations.map((reg) => (
                  <tr key={reg.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-indigo-700">
                      {reg.registration_code}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">{reg.participant_name}</p>
                      <p className="text-xs text-slate-500">{reg.participant_email}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {reg.participant_phone || '—'}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
                        {reg.ticketCategory?.name || '—'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {new Date(reg.created_at).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedParticipant(reg)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Participant Full Details Modal */}
      {selectedParticipant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {selectedParticipant.participant_name}
                </h3>
                <p className="font-mono text-xs text-indigo-600">
                  {selectedParticipant.registration_code}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedParticipant(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Email</span>
                <span className="font-medium">{selectedParticipant.participant_email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Phone</span>
                <span className="font-medium">
                  {selectedParticipant.participant_phone || '—'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Ticket Pass</span>
                <span className="font-medium">
                  {selectedParticipant.ticketCategory?.name}
                </span>
              </div>

              {formFields.length > 0 && (
                <div className="mt-4 border-t border-slate-100 pt-3 space-y-2">
                  <p className="text-xs font-semibold uppercase text-slate-500">
                    Form Responses
                  </p>
                  {formFields.map((field) => {
                    const val = selectedParticipant.form_responses?.[field.field_key];
                    return (
                      <div key={field.id} className="flex justify-between gap-4">
                        <span className="text-slate-500">{field.label}</span>
                        <span className="text-right font-medium text-slate-900">
                          {Array.isArray(val) ? val.join(', ') : val ?? '—'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
