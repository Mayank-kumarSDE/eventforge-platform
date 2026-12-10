import { Calendar, Clock, MapPin, CheckCircle2 } from 'lucide-react';

export default function LandingPageRenderer({ event, config, organization }) {
  if (!config) return null;

  const theme = config.theme || {};
  const hero = config.hero || {};
  const sections = (config.sections || []).filter((s) => s.enabled !== false);
  const isClassic = config.template === 'classic';

  const primaryColor = theme.primaryColor || '#4F46E5';
  const backgroundColor = theme.backgroundColor || '#FFFFFF';
  const textColor = theme.textColor || '#111827';
  const fontFamily = theme.fontFamily || 'Inter';

  return (
    <div
      style={{
        backgroundColor,
        color: textColor,
        fontFamily,
      }}
      className="min-h-[420px] rounded-2xl border border-slate-200 overflow-hidden shadow-2xs"
    >
      {/* Hero Section */}
      <div
        className={`relative px-6 py-12 sm:px-10 ${
          isClassic ? 'text-left border-b border-slate-200' : 'text-center'
        }`}
        style={
          hero.bannerUrl
            ? {
                backgroundImage: `linear-gradient(rgba(15,23,42,0.65), rgba(15,23,42,0.75)), url(${hero.bannerUrl})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                color: '#FFFFFF',
              }
            : {
                backgroundColor: isClassic ? '#F8FAFC' : primaryColor,
                color: isClassic ? textColor : '#FFFFFF',
              }
        }
      >
        <div className={`mx-auto max-w-4xl ${isClassic ? '' : 'flex flex-col items-center'}`}>
          {organization?.name && (
            <span
              className="mb-3 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider"
              style={{
                backgroundColor: hero.bannerUrl || !isClassic ? 'rgba(255,255,255,0.18)' : `${primaryColor}1A`,
                color: hero.bannerUrl || !isClassic ? '#FFFFFF' : primaryColor,
              }}
            >
              {organization.name}
            </span>
          )}

          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            {hero.heading || event?.title}
          </h1>

          {hero.subheading && (
            <p className="mt-2 max-w-2xl text-base opacity-90">{hero.subheading}</p>
          )}

          {event && (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-4 text-sm opacity-95">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4" />
                {event.event_date}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4" />
                {event.start_time?.slice(0, 5)} – {event.end_time?.slice(0, 5)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4" />
                {event.mode === 'online' ? 'Online Event' : event.venue}
              </span>
            </div>
          )}

          {Array.isArray(hero.highlights) && hero.highlights.length > 0 && (
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {hero.highlights.map((item, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium"
                  style={{
                    backgroundColor: hero.bannerUrl || !isClassic ? 'rgba(255,255,255,0.16)' : `${primaryColor}15`,
                  }}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {item}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Dynamic Sections */}
      <div className="mx-auto max-w-4xl space-y-8 px-6 py-10 sm:px-10">
        {sections.map((section) => (
          <section key={section.id} className="space-y-3">
            <h2
              className="border-b pb-2 text-xl font-bold"
              style={{ borderColor: `${primaryColor}33`, color: primaryColor }}
            >
              {section.title}
            </h2>

            {section.type === 'about' && (
              <p className="whitespace-pre-line text-sm leading-relaxed opacity-90">
                {section.data?.content || event?.description}
              </p>
            )}

            {section.type === 'schedule' && (
              <div className="space-y-2.5">
                {(section.data?.items || []).length === 0 ? (
                  <p className="text-sm opacity-60">Schedule details coming soon.</p>
                ) : (
                  section.data.items.map((item, i) => (
                    <div
                      key={i}
                      className="flex flex-col gap-1 rounded-lg border border-slate-200/70 p-3 sm:flex-row sm:items-center sm:gap-4"
                    >
                      <span
                        className="shrink-0 text-xs font-bold uppercase"
                        style={{ color: primaryColor }}
                      >
                        {item.time}
                      </span>
                      <div>
                        <p className="text-sm font-semibold">{item.title}</p>
                        {item.speaker && (
                          <p className="text-xs opacity-75">{item.speaker}</p>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {section.type === 'speakers' && (
              <div className="grid gap-4 sm:grid-cols-2">
                {(section.data?.items || []).length === 0 ? (
                  <p className="text-sm opacity-60">Speakers to be announced.</p>
                ) : (
                  section.data.items.map((sp, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3 rounded-xl border border-slate-200/70 p-3.5"
                    >
                      {sp.photoUrl ? (
                        <img
                          src={sp.photoUrl}
                          alt={sp.name}
                          className="h-12 w-12 rounded-full object-cover"
                        />
                      ) : (
                        <div
                          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                          style={{ backgroundColor: primaryColor }}
                        >
                          {sp.name?.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <p className="text-sm font-semibold">{sp.name}</p>
                        <p className="text-xs opacity-75">{sp.role}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {section.type === 'sponsors' && (
              <div className="flex flex-wrap gap-3">
                {(section.data?.items || []).length === 0 ? (
                  <p className="text-sm opacity-60">No sponsors listed yet.</p>
                ) : (
                  section.data.items.map((sp, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-2 rounded-lg border border-slate-200/70 px-4 py-2 text-sm font-medium"
                    >
                      {sp.logoUrl && (
                        <img
                          src={sp.logoUrl}
                          alt={sp.name}
                          className="h-6 w-6 rounded object-contain"
                        />
                      )}
                      <span>{sp.name}</span>
                      {sp.tier && (
                        <span className="text-xs opacity-65">({sp.tier})</span>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {section.type === 'venue' && (
              <div className="rounded-xl border border-slate-200/70 p-4 text-sm">
                <p className="font-semibold">
                  {section.data?.mode === 'online' ? 'Online Event' : 'Venue'}:{' '}
                  {section.data?.venue || event?.venue}
                </p>
                {section.data?.instructions && (
                  <p className="mt-1 opacity-80">{section.data.instructions}</p>
                )}
              </div>
            )}

            {section.type === 'faqs' && (
              <div className="space-y-3">
                {(section.data?.items || []).length === 0 ? (
                  <p className="text-sm opacity-60">No FAQs added yet.</p>
                ) : (
                  section.data.items.map((faq, i) => (
                    <div key={i} className="rounded-lg border border-slate-200/70 p-3.5">
                      <p className="text-sm font-semibold">{faq.question}</p>
                      <p className="mt-1 text-sm opacity-80">{faq.answer}</p>
                    </div>
                  ))
                )}
              </div>
            )}

            {section.type === 'contact' && (
              <div className="text-sm space-y-1 opacity-90">
                <p>
                  <span className="font-semibold">Contact:</span>{' '}
                  {section.data?.contactInfo || event?.contact_info}
                </p>
                {(section.data?.organizerDetails || event?.organizer_details) && (
                  <p>
                    <span className="font-semibold">Organizer:</span>{' '}
                    {section.data?.organizerDetails || event?.organizer_details}
                  </p>
                )}
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
