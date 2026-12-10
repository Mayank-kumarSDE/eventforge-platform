import { useState } from 'react';
import { Upload } from 'lucide-react';

const CATEGORIES = [
  'Technology',
  'Hackathon',
  'Workshop',
  'Conference',
  'Cultural',
  'Sports',
  'Networking',
  'Other',
];

export default function EventDetailsForm({
  initialData = null,
  onSubmit,
  submitting = false,
  submitLabel = 'Create Event',
}) {
  const [form, setForm] = useState({
    title: initialData?.title || '',
    description: initialData?.description || '',
    category: initialData?.category || 'Technology',
    event_date: initialData?.event_date || '',
    start_time: initialData?.start_time?.slice(0, 5) || '10:00',
    end_time: initialData?.end_time?.slice(0, 5) || '17:00',
    mode: initialData?.mode || 'offline',
    venue: initialData?.venue || '',
    organizer_details: initialData?.organizer_details || '',
    contact_info: initialData?.contact_info || '',
  });

  const [bannerFile, setBannerFile] = useState(null);
  const [bannerPreview, setBannerPreview] = useState(initialData?.banner_url || '');
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(initialData?.logo_url || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        formData.append(key, value);
      }
    });
    if (bannerFile) formData.append('banner', bannerFile);
    if (logoFile) formData.append('logo', logoFile);
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Event Name *
          </label>
          <input
            type="text"
            required
            minLength={3}
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g. TechFest 2026"
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Category *
          </label>
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Event Mode *
          </label>
          <select
            value={form.mode}
            onChange={(e) => setForm({ ...form, mode: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
          >
            <option value="offline">Offline (In-Person)</option>
            <option value="online">Online (Virtual)</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Event Date *
          </label>
          <input
            type="date"
            required
            value={form.event_date}
            onChange={(e) => setForm({ ...form, event_date: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Start Time *
            </label>
            <input
              type="time"
              required
              value={form.start_time}
              onChange={(e) => setForm({ ...form, start_time: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              End Time *
            </label>
            <input
              type="time"
              required
              value={form.end_time}
              onChange={(e) => setForm({ ...form, end_time: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
            />
          </div>
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-sm font-medium text-slate-700">
            {form.mode === 'online' ? 'Meeting Link / Platform *' : 'Venue / Location *'}
          </label>
          <input
            type="text"
            required
            value={form.venue}
            onChange={(e) => setForm({ ...form, venue: e.target.value })}
            placeholder={
              form.mode === 'online'
                ? 'e.g. Zoom / Google Meet link'
                : 'e.g. Main Auditorium, Block A'
            }
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Event Description * (min 10 chars)
          </label>
          <textarea
            rows={4}
            required
            minLength={10}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Describe what participants will experience..."
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Contact Information *
          </label>
          <input
            type="text"
            required
            value={form.contact_info}
            onChange={(e) => setForm({ ...form, contact_info: e.target.value })}
            placeholder="events@org.com / +91 9876543210"
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Organizer Details
          </label>
          <input
            type="text"
            value={form.organizer_details}
            onChange={(e) => setForm({ ...form, organizer_details: e.target.value })}
            placeholder="Hosted by Computer Science Club"
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Event Banner
          </label>
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 p-4 text-center transition hover:border-indigo-400 hover:bg-indigo-50/40">
            {bannerPreview ? (
              <img
                src={bannerPreview}
                alt="Banner preview"
                className="mb-2 h-28 w-full rounded-lg object-cover"
              />
            ) : (
              <Upload className="mb-2 h-6 w-6 text-slate-400" />
            )}
            <span className="text-xs font-medium text-slate-600">
              {bannerFile ? bannerFile.name : 'Upload Event Banner (16:9)'}
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  setBannerFile(f);
                  setBannerPreview(URL.createObjectURL(f));
                }
              }}
              className="hidden"
            />
          </label>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Event Logo
          </label>
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 p-4 text-center transition hover:border-indigo-400 hover:bg-indigo-50/40">
            {logoPreview ? (
              <img
                src={logoPreview}
                alt="Logo preview"
                className="mb-2 h-28 w-28 rounded-xl object-cover"
              />
            ) : (
              <Upload className="mb-2 h-6 w-6 text-slate-400" />
            )}
            <span className="text-xs font-medium text-slate-600">
              {logoFile ? logoFile.name : 'Upload Event Logo (Square)'}
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  setLogoFile(f);
                  setLogoPreview(URL.createObjectURL(f));
                }
              }}
              className="hidden"
            />
          </label>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-60"
        >
          {submitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
