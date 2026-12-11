import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { CheckCircle2, Download, Ticket } from 'lucide-react';
import QRCode from 'qrcode';
import { getApiErrorMessage } from '../api/client';
import { getPublicEventApi, registerPublicEventApi } from '../api/public.api';
import LandingPageRenderer from '../components/LandingPageRenderer';

export default function PublicEventPage() {
  const { slug } = useParams();
  const [eventData, setEventData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedTicketId, setSelectedTicketId] = useState('');
  const [participant, setParticipant] = useState({
    participant_name: '',
    participant_email: '',
    participant_phone: '',
  });
  const [responses, setResponses] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmation, setConfirmation] = useState(null);
  const [qrDataUrl, setQrDataUrl] = useState('');

  useEffect(() => {
    getPublicEventApi(slug)
      .then((data) => {
        setEventData(data);
        const firstOpen = (data.ticket_categories || []).find((t) => t.is_registration_open);
        if (firstOpen) setSelectedTicketId(String(firstOpen.id));
      })
      .catch((err) => setError(getApiErrorMessage(err, 'Event not found')))
      .finally(() => setLoading(false));
  }, [slug]);

  const handleDynamicChange = (key, value) => {
    setResponses((prev) => ({ ...prev, [key]: value }));
  };

  const handleCheckboxToggle = (key, option) => {
    setResponses((prev) => {
      const current = Array.isArray(prev[key]) ? prev[key] : [];
      const exists = current.includes(option);
      return {
        ...prev,
        [key]: exists ? current.filter((o) => o !== option) : [...current, option],
      };
    });
  };

  const dynamicFields = eventData?.form_fields || [];
  const nameField = dynamicFields.find(
    (f) => f.field_type === 'short_text' && f.field_key.includes('name')
  );
  const emailField = dynamicFields.find(
    (f) => f.field_type === 'email' || f.field_key.includes('email')
  );
  const phoneField = dynamicFields.find(
    (f) => f.field_type === 'phone' || f.field_key.includes('phone')
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitting(true);
    try {
      const resolvedName = nameField
        ? responses[nameField.field_key] || participant.participant_name
        : participant.participant_name;
      const resolvedEmail = emailField
        ? responses[emailField.field_key] || participant.participant_email
        : participant.participant_email;
      const resolvedPhone = phoneField
        ? responses[phoneField.field_key] || participant.participant_phone
        : participant.participant_phone;

      const result = await registerPublicEventApi(slug, {
        ticket_category_id: Number(selectedTicketId),
        participant_name: resolvedName,
        participant_email: resolvedEmail,
        participant_phone: resolvedPhone || null,
        form_responses: responses,
      });
      setConfirmation(result);
      const qrPayload = JSON.stringify({
        registration_code: result.registration_code,
        event: result.event.title,
        participant: result.participant_name,
        ticket: result.ticket_category.name,
      });
      const qrUrl = await QRCode.toDataURL(qrPayload, { width: 220, margin: 2 });
      setQrDataUrl(qrUrl);
    } catch (err) {
      setSubmitError(getApiErrorMessage(err, 'Failed to complete registration'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  if (error || !eventData) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <h1 className="text-xl font-bold text-slate-900">Event Unavailable</h1>
          <p className="mt-2 text-sm text-slate-500">{error || 'This event could not be found.'}</p>
        </div>
      </div>
    );
  }

  if (confirmation) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
        <div className="w-full max-w-lg rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Registration Confirmed!</h1>
          <p className="mt-1 text-sm text-slate-600">
            You are registered for <span className="font-semibold">{confirmation.event.title}</span>.
          </p>

          <div className="mt-6 rounded-xl bg-slate-50 p-4 text-left text-sm space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-500">Registration ID</span>
              <span className="font-mono font-bold text-indigo-600">
                {confirmation.registration_code}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Participant</span>
              <span className="font-medium text-slate-900">{confirmation.participant_name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Ticket Pass</span>
              <span className="font-medium text-slate-900">{confirmation.ticket_category.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Date &amp; Time</span>
              <span className="font-medium text-slate-900">
                {confirmation.event.event_date} • {confirmation.event.start_time?.slice(0, 5)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Venue</span>
              <span className="font-medium text-slate-900">{confirmation.event.venue}</span>
            </div>
          </div>

          {qrDataUrl && (
            <div className="mt-6 flex flex-col items-center">
              <img
                src={qrDataUrl}
                alt="Ticket QR Code"
                className="h-44 w-44 rounded-xl border border-slate-200 p-2"
              />
              <a
                href={qrDataUrl}
                download={`ticket-${confirmation.registration_code}.png`}
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Download className="h-4 w-4" />
                Download Ticket QR
              </a>
            </div>
          )}

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Back to Event Page
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-5xl space-y-8">
        {/* Module 4/7: Rendered Landing Page */}
        <LandingPageRenderer
          event={eventData}
          config={eventData.landing_page_config}
          organization={eventData.organization}
        />

        {/* Module 5, 6, 8: Tickets & Dynamic Registration Form */}
        <div
          id="register"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
        >
          <div className="mb-6 flex items-center gap-2.5">
            <Ticket className="h-6 w-6 text-indigo-600" />
            <div>
              <h2 className="text-xl font-bold text-slate-900">Register for this Event</h2>
              <p className="text-xs text-slate-500">All passes are free. Select a ticket category and fill in your details.</p>
            </div>
          </div>

          {!eventData.is_registration_open ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-center text-sm font-medium text-amber-800">
              Registrations are currently closed for this event.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {submitError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {submitError}
                </div>
              )}

              {/* Ticket Categories */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-800">
                  Select Ticket Category *
                </label>
                <div className="grid gap-3 sm:grid-cols-2">
                  {(eventData.ticket_categories || []).map((cat) => (
                    <label
                      key={cat.id}
                      className={`flex cursor-pointer items-start justify-between rounded-xl border p-4 transition ${
                        !cat.is_registration_open
                          ? 'cursor-not-allowed border-slate-200 bg-slate-50 opacity-60'
                          : selectedTicketId === String(cat.id)
                            ? 'border-indigo-600 bg-indigo-50/50 ring-1 ring-indigo-600'
                            : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <input
                          type="radio"
                          name="ticket_category"
                          value={cat.id}
                          disabled={!cat.is_registration_open}
                          checked={selectedTicketId === String(cat.id)}
                          onChange={(e) => setSelectedTicketId(e.target.value)}
                          className="mt-1 h-4 w-4 text-indigo-600"
                        />
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{cat.name}</p>
                          {cat.description && (
                            <p className="text-xs text-slate-500">{cat.description}</p>
                          )}
                        </div>
                      </div>
                      <span className="shrink-0 text-xs font-semibold text-indigo-700">
                        {cat.is_registration_open
                          ? `${cat.remaining_seats} left`
                          : 'Sold Out / Closed'}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Core Participant Fields (only shown if not already in dynamic form) */}
              {(!nameField || !emailField || !phoneField) && (
                <div className="grid gap-4 sm:grid-cols-3">
                  {!nameField && (
                    <div>
                      <label className="mb-1 block text-sm font-medium text-slate-700">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={participant.participant_name}
                        onChange={(e) =>
                          setParticipant({ ...participant, participant_name: e.target.value })
                        }
                        className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                      />
                    </div>
                  )}
                  {!emailField && (
                    <div>
                      <label className="mb-1 block text-sm font-medium text-slate-700">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={participant.participant_email}
                        onChange={(e) =>
                          setParticipant({ ...participant, participant_email: e.target.value })
                        }
                        className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                      />
                    </div>
                  )}
                  {!phoneField && (
                    <div>
                      <label className="mb-1 block text-sm font-medium text-slate-700">
                        Phone Number
                      </label>
                      <input
                        type="text"
                        value={participant.participant_phone}
                        onChange={(e) =>
                          setParticipant({ ...participant, participant_phone: e.target.value })
                        }
                        className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Dynamic Form Fields */}
              {(eventData.form_fields || []).length > 0 && (
                <div className="grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
                  {eventData.form_fields.map((field) => (
                    <div
                      key={field.id}
                      className={field.field_type === 'long_text' ? 'sm:col-span-2' : ''}
                    >
                      <label className="mb-1 block text-sm font-medium text-slate-700">
                        {field.label} {field.is_required && '*'}
                      </label>

                      {field.field_type === 'long_text' && (
                        <textarea
                          rows={3}
                          required={field.is_required}
                          value={responses[field.field_key] || ''}
                          onChange={(e) => handleDynamicChange(field.field_key, e.target.value)}
                          className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                        />
                      )}

                      {(field.field_type === 'short_text' ||
                        field.field_type === 'email' ||
                        field.field_type === 'phone' ||
                        field.field_type === 'number' ||
                        field.field_type === 'date') && (
                        <input
                          type={
                            field.field_type === 'short_text'
                              ? 'text'
                              : field.field_type === 'phone'
                                ? 'tel'
                                : field.field_type
                          }
                          required={field.is_required}
                          value={responses[field.field_key] || ''}
                          onChange={(e) => handleDynamicChange(field.field_key, e.target.value)}
                          className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                        />
                      )}

                      {field.field_type === 'dropdown' && (
                        <select
                          required={field.is_required}
                          value={responses[field.field_key] || ''}
                          onChange={(e) => handleDynamicChange(field.field_key, e.target.value)}
                          className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                        >
                          <option value="">Select an option</option>
                          {(field.options || []).map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      )}

                      {field.field_type === 'radio' && (
                        <div className="flex flex-wrap gap-3 pt-1">
                          {(field.options || []).map((opt) => (
                            <label key={opt} className="inline-flex items-center gap-1.5 text-sm">
                              <input
                                type="radio"
                                name={field.field_key}
                                required={field.is_required}
                                checked={responses[field.field_key] === opt}
                                onChange={() => handleDynamicChange(field.field_key, opt)}
                              />
                              {opt}
                            </label>
                          ))}
                        </div>
                      )}

                      {field.field_type === 'checkbox' && (
                        <div className="flex flex-wrap gap-3 pt-1">
                          {(field.options || []).map((opt) => (
                            <label key={opt} className="inline-flex items-center gap-1.5 text-sm">
                              <input
                                type="checkbox"
                                checked={
                                  Array.isArray(responses[field.field_key]) &&
                                  responses[field.field_key].includes(opt)
                                }
                                onChange={() => handleCheckboxToggle(field.field_key, opt)}
                              />
                              {opt}
                            </label>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || !selectedTicketId}
                className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-60"
              >
                {submitting ? 'Completing Registration...' : 'Complete Free Registration'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
