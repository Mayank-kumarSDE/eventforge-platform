import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { getApiErrorMessage } from '../api/client';
import {
  createTicketApi,
  deleteTicketApi,
  getTicketsApi,
  updateCapacityApi,
} from '../api/events.api';

export default function TicketsBuilder({ eventId }) {
  const [categories, setCategories] = useState([]);
  const [maxRegistrations, setMaxRegistrations] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [newTicket, setNewTicket] = useState({
    name: '',
    description: '',
    quantity: 50,
    reg_start: '',
    reg_end: '',
  });
  const [creating, setCreating] = useState(false);

  const loadTickets = () => {
    getTicketsApi(eventId)
      .then((data) => {
        setCategories(data.categories || []);
        setMaxRegistrations(
          data.max_registrations !== null && data.max_registrations !== undefined
            ? String(data.max_registrations)
            : ''
        );
      })
      .catch((err) => setError(getApiErrorMessage(err, 'Failed to load tickets')))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadTickets();
  }, [eventId]);

  const handleSaveCapacity = async () => {
    setError('');
    setMessage('');
    try {
      const value = maxRegistrations.trim() === '' ? null : Number(maxRegistrations);
      await updateCapacityApi(eventId, value);
      setMessage('Event maximum capacity updated!');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to update capacity'));
    }
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setCreating(true);
    try {
      const payload = {
        name: newTicket.name,
        description: newTicket.description || null,
        quantity: Number(newTicket.quantity),
        reg_start: newTicket.reg_start ? new Date(newTicket.reg_start).toISOString() : null,
        reg_end: newTicket.reg_end ? new Date(newTicket.reg_end).toISOString() : null,
      };
      await createTicketApi(eventId, payload);
      setNewTicket({ name: '', description: '', quantity: 50, reg_start: '', reg_end: '' });
      setMessage('Ticket category added!');
      loadTickets();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to create ticket category'));
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (ticketId) => {
    setError('');
    setMessage('');
    try {
      await deleteTicketApi(eventId, ticketId);
      setMessage('Ticket category deleted.');
      loadTickets();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to delete ticket category'));
    }
  };

  if (loading) {
    return <div className="py-12 text-center text-sm text-slate-500">Loading tickets...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-slate-900">Ticket Categories &amp; Capacity</h2>
        <p className="text-xs text-slate-500">
          All registrations are free. Add at least one ticket category before publishing your event.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
          {error}
        </div>
      )}
      {message && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-700">
          {message}
        </div>
      )}

      {/* Overall Max Capacity */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <label className="mb-1.5 block text-sm font-semibold text-slate-900">
          Maximum Event Registration Limit (Optional)
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="number"
            min={1}
            value={maxRegistrations}
            onChange={(e) => setMaxRegistrations(e.target.value)}
            placeholder="Leave blank for no global cap"
            className="w-64 rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <button
            type="button"
            onClick={handleSaveCapacity}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Save Limit
          </button>
        </div>
      </div>

      {/* Add Ticket Category */}
      <form
        onSubmit={handleCreateTicket}
        className="rounded-xl border border-slate-200 bg-white p-5 space-y-4"
      >
        <h3 className="text-sm font-semibold text-slate-900">Add New Ticket Category</h3>
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Category Name *
            </label>
            <input
              type="text"
              required
              value={newTicket.name}
              onChange={(e) => setNewTicket({ ...newTicket, name: e.target.value })}
              placeholder="e.g. Student Pass"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Total Seats *
            </label>
            <input
              type="number"
              required
              min={1}
              value={newTicket.quantity}
              onChange={(e) => setNewTicket({ ...newTicket, quantity: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Description
            </label>
            <input
              type="text"
              value={newTicket.description}
              onChange={(e) => setNewTicket({ ...newTicket, description: e.target.value })}
              placeholder="e.g. Valid college ID required"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Registration Start (Optional)
            </label>
            <input
              type="datetime-local"
              value={newTicket.reg_start}
              onChange={(e) => setNewTicket({ ...newTicket, reg_start: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Registration End (Optional)
            </label>
            <input
              type="datetime-local"
              value={newTicket.reg_end}
              onChange={(e) => setNewTicket({ ...newTicket, reg_end: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={creating}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              {creating ? 'Adding...' : 'Add Category'}
            </button>
          </div>
        </div>
      </form>

      {/* Existing Categories */}
      <div className="grid gap-3 sm:grid-cols-2">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="flex items-start justify-between rounded-xl border border-slate-200 bg-white p-4"
          >
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-semibold text-slate-900">{cat.name}</h4>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                    cat.is_registration_open
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {cat.is_registration_open ? 'Open' : 'Closed'}
                </span>
              </div>
              {cat.description && (
                <p className="mt-0.5 text-xs text-slate-500">{cat.description}</p>
              )}
              <p className="mt-2 text-xs font-medium text-slate-700">
                Booked: {cat.registered_count} / {cat.quantity} •{' '}
                <span className="text-indigo-600">{cat.remaining_seats} left</span>
              </p>
            </div>

            <button
              type="button"
              onClick={() => handleDelete(cat.id)}
              title="Delete category"
              className="rounded p-1.5 text-red-500 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
