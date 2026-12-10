import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { getApiErrorMessage } from '../api/client';
import { createEventApi } from '../api/events.api';
import EventDetailsForm from '../components/EventDetailsForm';
import Navbar from '../components/Navbar';

export default function CreateEventPage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleCreate = async (formData) => {
    setError('');
    setSubmitting(true);
    try {
      const event = await createEventApi(formData);
      navigate(`/events/${event.id}/manage`);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to create event'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <Link
          to="/dashboard"
          className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs sm:p-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-slate-900">Create New Event</h1>
            <p className="mt-1 text-sm text-slate-500">
              Step 1: Enter basic details and media. Next, you&apos;ll customize the landing page, registration form, and tickets.
            </p>
          </div>

          {error && (
            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <EventDetailsForm
            onSubmit={handleCreate}
            submitting={submitting}
            submitLabel="Create Event & Continue"
          />
        </div>
      </main>
    </div>
  );
}
