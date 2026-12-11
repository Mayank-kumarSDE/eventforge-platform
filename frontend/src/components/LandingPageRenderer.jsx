import {
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  HelpCircle,
  Info,
  Mail,
  MapPin,
  Mic,
  Sparkles,
  UserCheck,
} from 'lucide-react';

const SECTION_ICONS = {
  about: Info,
  schedule: Clock,
  speakers: Mic,
  sponsors: Award,
  venue: MapPin,
  faqs: HelpCircle,
  contact: Mail,
};

export default function LandingPageRenderer({ event, config, organization }) {
  if (!config) return null;

  const theme = config.theme || {};
  const hero = config.hero || {};
  const sections = (config.sections || []).filter((s) => s.enabled !== false);
  const isClassic = config.template === 'classic';

  const primaryColor = theme.primaryColor || '#4F46E5';
  const backgroundColor = theme.backgroundColor || '#FFFFFF';
  const textColor = theme.textColor || '#111827';
  const fontFamily = `${theme.fontFamily || 'Inter'}, ui-sans-serif, system-ui, -apple-system, sans-serif`;

  return (
    <div
      style={{
        backgroundColor,
        color: textColor,
        fontFamily,
      }}
      className="overflow-hidden rounded-3xl border border-slate-200/80 shadow-lg"
    >
      {/* Hero Section */}
      <div
        className={`relative px-6 py-14 sm:px-12 sm:py-16 ${
          isClassic ? 'border-b border-slate-200/80 text-left' : 'text-center'
        }`}
        style={
          hero.bannerUrl
            ? {
                backgroundImage: `linear-gradient(135deg, rgba(15,23,42,0.78), rgba(15,23,42,0.62)), url(${hero.bannerUrl})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                color: '#FFFFFF',
              }
            : isClassic
              ? {
                  background: `linear-gradient(135deg, ${primaryColor}12 0%, ${primaryColor}05 100%)`,
                  color: textColor,
                }
              : {
                  background: `linear-gradient(135deg, ${primaryColor} 0%, #1E1B4B 100%)`,
                  color: '#FFFFFF',
                }
        }
      >
        <div className={`mx-auto max-w-4xl ${isClassic ? '' : 'flex flex-col items-center'}`}>
          <div className={`mb-4 flex items-center gap-3 ${isClassic ? '' : 'justify-center'}`}>
            {(event?.logo_url || organization?.logo_url) && (
              <img
                src={event?.logo_url || organization?.logo_url}
                alt={organization?.name || event?.title}
                className="h-11 w-11 rounded-xl border border-white/25 bg-white object-cover shadow-sm"
              />
            )}
            {organization?.name && (
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold uppercase tracking-wider backdrop-blur-xs"
                style={{
                  backgroundColor:
                    hero.bannerUrl || !isClassic ? 'rgba(255,255,255,0.16)' : `${primaryColor}1A`,
                  color: hero.bannerUrl || !isClassic ? '#FFFFFF' : primaryColor,
                }}
              >
                <Sparkles className="h-3.5 w-3.5" />
                {organization.name}
              </span>
            )}
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
            {hero.heading || event?.title}
          </h1>

          {hero.subheading && (
            <p className="mt-3 max-w-2xl text-base leading-relaxed opacity-90 sm:text-lg">
              {hero.subheading}
            </p>
          )}

          {event && (
            <div
              className={`mt-6 flex flex-wrap gap-2.5 text-xs font-medium sm:text-sm ${
                isClassic ? '' : 'justify-center'
              }`}
            >
              <span
                className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 backdrop-blur-xs"
                style={{
                  backgroundColor:
                    hero.bannerUrl || !isClassic ? 'rgba(255,255,255,0.14)' : `${primaryColor}12`,
                }}
              >
                <Calendar className="h-4 w-4" />
                {event.event_date}
              </span>
              <span
                className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 backdrop-blur-xs"
                style={{
                  backgroundColor:
                    hero.bannerUrl || !isClassic ? 'rgba(255,255,255,0.14)' : `${primaryColor}12`,
                }}
              >
                <Clock className="h-4 w-4" />
                {event.start_time?.slice(0, 5)} – {event.end_time?.slice(0, 5)}
              </span>
              <span
                className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 backdrop-blur-xs"
                style={{
                  backgroundColor:
                    hero.bannerUrl || !isClassic ? 'rgba(255,255,255,0.14)' : `${primaryColor}12`,
                }}
              >
                <MapPin className="h-4 w-4" />
                {event.mode === 'online' ? 'Online Event' : event.venue}
              </span>
            </div>
          )}

          {Array.isArray(hero.highlights) && hero.highlights.length > 0 && (
            <div
              className={`mt-5 flex flex-wrap gap-2 ${isClassic ? '' : 'justify-center'}`}
            >
              {hero.highlights.map((item, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium"
                  style={{
                    borderColor:
                      hero.bannerUrl || !isClassic ? 'rgba(255,255,255,0.28)' : `${primaryColor}40`,
                    backgroundColor:
                      hero.bannerUrl || !isClassic ? 'rgba(255,255,255,0.1)' : `${primaryColor}0D`,
                  }}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {item}
                </span>
              ))}
            </div>
          )}

          <div className="mt-7">
            <a
              href="#register"
              className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold shadow-md transition hover:opacity-95"
              style={{
                backgroundColor: hero.bannerUrl || !isClassic ? '#FFFFFF' : primaryColor,
                color: hero.bannerUrl || !isClassic ? primaryColor : '#FFFFFF',
              }}
            >
              Register Now for Free ↓
            </a>
          </div>
        </div>
      </div>

      {/* Dynamic Sections */}
      <div className="mx-auto max-w-4xl space-y-6 px-5 py-10 sm:px-10">
        {sections.map((section) => {
          const Icon = SECTION_ICONS[section.type] || Info;
          return (
            <section
              key={section.id}
              className="rounded-2xl border border-slate-200/70 bg-white/5 p-6 shadow-2xs backdrop-blur-xs"
            >
              <div className="mb-4 flex items-center gap-2.5">
                <div
                  className="flex h-8 w-8 items-center justify-center rounded-lg"
                  style={{ backgroundColor: `${primaryColor}1A`, color: primaryColor }}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <h2 className="text-lg font-bold tracking-tight sm:text-xl">
                  {section.title}
                </h2>
              </div>

              {section.type === 'about' && (
                <p className="whitespace-pre-line text-sm leading-7 opacity-85">
                  {section.data?.content || event?.description}
                </p>
              )}

              {section.type === 'schedule' && (
                <div className="space-y-3">
                  {(section.data?.items || []).length === 0 ? (
                    <p className="text-sm opacity-60">Schedule details will be announced soon.</p>
                  ) : (
                    section.data.items.map((item, i) => (
                      <div
                        key={i}
                        className="flex flex-col gap-2 rounded-xl border border-slate-200/60 p-3.5 sm:flex-row sm:items-center sm:gap-4"
                      >
                        <span
                          className="inline-block w-fit shrink-0 rounded-lg px-2.5 py-1 text-xs font-bold uppercase"
                          style={{ backgroundColor: `${primaryColor}18`, color: primaryColor }}
                        >
                          {item.time}
                        </span>
                        <div>
                          <p className="text-sm font-semibold">{item.title}</p>
                          {item.speaker && (
                            <p className="text-xs opacity-70">{item.speaker}</p>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {section.type === 'speakers' && (
                <div className="grid gap-3.5 sm:grid-cols-2">
                  {(section.data?.items || []).length === 0 ? (
                    <p className="text-sm opacity-60">Speakers to be announced soon.</p>
                  ) : (
                    section.data.items.map((sp, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-3.5 rounded-xl border border-slate-200/60 p-4"
                      >
                        {sp.photoUrl ? (
                          <img
                            src={sp.photoUrl}
                            alt={sp.name}
                            className="h-12 w-12 rounded-full object-cover ring-2 ring-slate-200"
                          />
                        ) : (
                          <div
                            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white shadow-xs"
                            style={{ backgroundColor: primaryColor }}
                          >
                            {sp.name?.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <p className="text-sm font-bold">{sp.name}</p>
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
                        className="flex items-center gap-2.5 rounded-xl border border-slate-200/60 px-4 py-2.5 text-sm font-semibold"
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
                          <span
                            className="rounded-full px-2 py-0.5 text-[11px] font-medium"
                            style={{ backgroundColor: `${primaryColor}18`, color: primaryColor }}
                          >
                            {sp.tier}
                          </span>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}

              {section.type === 'venue' && (
                <div className="flex flex-col gap-2 rounded-xl border border-slate-200/60 p-4 text-sm">
                  <div className="flex items-center gap-2">
                    <span
                      className="rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase"
                      style={{ backgroundColor: `${primaryColor}18`, color: primaryColor }}
                    >
                      {section.data?.mode === 'online' ? 'Virtual' : 'In-Person'}
                    </span>
                    <span className="font-semibold">
                      {section.data?.venue || event?.venue}
                    </span>
                  </div>
                  {section.data?.instructions && (
                    <p className="text-sm opacity-80">{section.data.instructions}</p>
                  )}
                </div>
              )}

              {section.type === 'faqs' && (
                <div className="space-y-3">
                  {(section.data?.items || []).length === 0 ? (
                    <p className="text-sm opacity-60">No FAQs added yet.</p>
                  ) : (
                    section.data.items.map((faq, i) => (
                      <div key={i} className="rounded-xl border border-slate-200/60 p-4">
                        <p className="flex items-start gap-2 text-sm font-semibold">
                          <span style={{ color: primaryColor }}>Q.</span>
                          <span>{faq.question}</span>
                        </p>
                        <p className="mt-1.5 pl-5 text-sm opacity-80">{faq.answer}</p>
                      </div>
                    ))
                  )}
                </div>
              )}

              {section.type === 'contact' && (
                <div className="grid gap-3 text-sm sm:grid-cols-2">
                  <div className="flex items-center gap-2.5 rounded-xl border border-slate-200/60 p-3.5">
                    <Mail className="h-4 w-4 shrink-0" style={{ color: primaryColor }} />
                    <div>
                      <p className="text-xs opacity-60">Contact</p>
                      <p className="font-medium">
                        {section.data?.contactInfo || event?.contact_info}
                      </p>
                    </div>
                  </div>
                  {(section.data?.organizerDetails || event?.organizer_details) && (
                    <div className="flex items-center gap-2.5 rounded-xl border border-slate-200/60 p-3.5">
                      <UserCheck className="h-4 w-4 shrink-0" style={{ color: primaryColor }} />
                      <div>
                        <p className="text-xs opacity-60">Organizer</p>
                        <p className="font-medium">
                          {section.data?.organizerDetails || event?.organizer_details}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
