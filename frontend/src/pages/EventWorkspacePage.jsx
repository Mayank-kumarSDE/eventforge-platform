import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Check, Copy, ExternalLink, Globe, Trash2 } from 'lucide-react';
import { getApiErrorMessage } from '../api/client';
import {
  deleteEventApi,
  getEventByIdApi,
  updateEventApi,
  updateEventStatusApi,
} from '../api/events.api';
import EventDetailsForm from '../components/EventDetailsForm';
import FormBuilder from '../components/FormBuilder';
import LandingPageBuilder from '../components/LandingPageBuilder';
import Navbar from '../components/Navbar';
import ParticipantsManager from '../components/ParticipantsManager';
import TicketsBuilder from '../components/TicketsBuilder';

const TABS = [
  { id: 'landing', label: '1. Landing Page Builder' },
  { id: 'form', label: '2. Registration Form' },
  { id: 'tickets', label: '3. Tickets & Capacity' },
  { id: 'participants', label: '4. Participants & Stats' },
  { id: 'details', label: '5. Basic Details' },
];

export default function EventWorkspacePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = TABS.some((t) => t.id === searchParams.get('tab'))
    ? searchParams.get('tab')
    : 'landing';
  const [event, setEvent] = useState(null);
  const [activeTab, setActiveTab] = useState(initialTab);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusError, setStatusError] = useState('');
  const [copied, setCopied] = useState(false);
  const [savingDetails, setSavingDetails] = useState(false);

  const loadEvent = () => {
    getEventByIdApi(id)
      .then(setEvent)
      .catch((err) => setError(getApiErrorMessage(err, 'Failed to load event')))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadEvent();
  }, [id]);

  const handleStatusChange = async (newStatus) => {
    setStatusError('');
    try {
      const updated = await updateEventStatusApi(id, newStatus);
      setEvent(updated);
    } catch (err) {
      setStatusError(getApiErrorMessage(err, 'Failed to update event status'));
    }
  };

  const handleUpdateDetails = async (formData) => {
    setStatusError('');
    setSavingDetails(true);
    try {
      const updated = await updateEventApi(id, formData);
      setEvent(updated);
    } catch (err) {
      setStatusError(getApiErrorMessage(err, 'Failed to update event'));
    } finally {
      setSavingDetails(false);
    }
  };

  const publicUrl = event ? `${window.location.origin}/event/${event.slug}` : '';

  const handleCopy = () => {
    navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDeleteEvent = async () => {
    if (!window.confirm(`Are you sure you want to delete "${event.title}"? This cannot be undone.`)) {
      return;
    }
    setStatusError('');
    try {
      await deleteEventApi(id);
      navigate('/dashboard');
    } catch (err) {
      setStatusError(getApiErrorMessage(err, 'Failed to delete event'));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <Link
          to="/dashboard"
          className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>

        {loading ? (
          <div className="py-16 text-center text-sm text-slate-500">Loading event workspace...</div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
            {error}
          </div>
        ) : (
          event && (
            <>
              {/* Header & Publish Bar */}
              <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                  <div className="flex items-center gap-3.5">
                    {event.logo_url && (
                      <img
                        src={event.logo_url}
                        alt={event.title}
                        className="h-12 w-12 shrink-0 rounded-xl border border-slate-200 object-cover"
                      />
                    )}
                    <div>
                      <div className="flex items-center gap-3">
                        <h1 className="text-2xl font-bold text-slate-900">{event.title}</h1>
                        <span className="rounded-full bg-indigo-50 px-3 py-0.5 text-xs font-semibold capitalize text-indigo-700">
                          {event.status}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {event.event_date} • {event.start_time?.slice(0, 5)} –{' '}
                        {event.end_time?.slice(0, 5)} • {event.venue}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {event.status !== 'published' ? (
                      <button
                        type="button"
                        onClick={() => handleStatusChange('published')}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                      >
                        <Globe className="h-4 w-4" />
                        Publish Event
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => handleStatusChange('closed')}
                          className="rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                        >
                          Close Registrations
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStatusChange('draft')}
                          className="rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 text-sm font-medium text-amber-800 hover:bg-amber-100"
                        >
                          Unpublish
                        </button>
                      </>
                    )}

                    {(event.status === 'published' || event.status === 'closed') && (
                      <>
                        <button
                          type="button"
                          onClick={handleCopy}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                        >
                          {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                          {copied ? 'Copied!' : 'Copy Public Link'}
                        </button>
                        <Link
                          to={`/event/${event.slug}`}
                          target="_blank"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-slate-800"
                        >
                          <ExternalLink className="h-4 w-4" />
                          Open Public Page
                        </Link>
                      </>
                    )}

                    <button
                      type="button"
                      onClick={handleDeleteEvent}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100"
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </button>
                  </div>
                </div>

                {statusError && (
                  <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
                    {statusError}
                  </div>
                )}

                <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                  {TABS.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setActiveTab(tab.id);
                        setSearchParams({ tab: tab.id });
                      }}
                      className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                        activeTab === tab.id
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Active Tab Content */}
              {activeTab === 'landing' && <LandingPageBuilder event={event} />}
              {activeTab === 'form' && <FormBuilder eventId={event.id} />}
              {activeTab === 'tickets' && <TicketsBuilder eventId={event.id} />}
              {activeTab === 'participants' && <ParticipantsManager eventId={event.id} />}
              {activeTab === 'details' && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                  <EventDetailsForm
                    initialData={event}
                    onSubmit={handleUpdateDetails}
                    submitting={savingDetails}
                    submitLabel="Update Event Details"
                  />
                </div>
              )}
            </>
          )
        )}
      </main>
    </div>
  );
}
