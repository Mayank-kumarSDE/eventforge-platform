import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  Plus,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { getApiErrorMessage } from '../api/client';
import {
  getLandingPageApi,
  updateLandingPageApi,
  uploadLandingMediaApi,
} from '../api/events.api';
import LandingPageRenderer from './LandingPageRenderer';

const SECTION_TEMPLATES = {
  about: { title: 'About the Event', data: { content: '' } },
  schedule: { title: 'Event Schedule', data: { items: [{ time: '10:00 AM', title: 'Opening Keynote', speaker: '' }] } },
  speakers: { title: 'Speakers & Guests', data: { items: [{ name: 'Speaker Name', role: 'Designation', photoUrl: '' }] } },
  sponsors: { title: 'Sponsors', data: { items: [{ name: 'Sponsor Name', tier: 'Gold', logoUrl: '' }] } },
  venue: { title: 'Venue Details', data: { mode: 'offline', venue: '', instructions: '' } },
  faqs: { title: 'FAQs', data: { items: [{ question: 'Who can attend?', answer: 'Open to all.' }] } },
  contact: { title: 'Contact Information', data: { contactInfo: '', organizerDetails: '' } },
};

export default function LandingPageBuilder({ event }) {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [newHighlight, setNewHighlight] = useState('');
  const [newSectionType, setNewSectionType] = useState('about');

  useEffect(() => {
    getLandingPageApi(event.id)
      .then((res) => setConfig(res.config))
      .catch((err) => setError(getApiErrorMessage(err, 'Failed to load landing page')))
      .finally(() => setLoading(false));
  }, [event.id]);

  const handleSave = async () => {
    setError('');
    setMessage('');
    setSaving(true);
    try {
      const res = await updateLandingPageApi(event.id, config);
      setConfig(res.config);
      setMessage('Landing page saved successfully!');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to save landing page'));
    } finally {
      setSaving(false);
    }
  };

  const handleBannerUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await uploadLandingMediaApi(event.id, file);
      setConfig((prev) => ({
        ...prev,
        hero: { ...prev.hero, bannerUrl: res.url },
      }));
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to upload image'));
    }
  };

  const moveSection = (index, direction) => {
    const next = [...config.sections];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setConfig({ ...config, sections: next });
  };

  const removeSection = (index) => {
    setConfig({
      ...config,
      sections: config.sections.filter((_, i) => i !== index),
    });
  };

  const addSection = () => {
    const tpl = SECTION_TEMPLATES[newSectionType];
    setConfig({
      ...config,
      sections: [
        ...config.sections,
        {
          id: `sec-${Date.now()}`,
          type: newSectionType,
          title: tpl.title,
          enabled: true,
          data: JSON.parse(JSON.stringify(tpl.data)),
        },
      ],
    });
  };

  const updateSectionField = (index, updater) => {
    const next = [...config.sections];
    next[index] = updater(next[index]);
    setConfig({ ...config, sections: next });
  };

  if (loading) {
    return <div className="py-12 text-center text-sm text-slate-500">Loading builder...</div>;
  }

  if (!config) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Landing Page Builder</h2>
          <p className="text-xs text-slate-500">
            Customize template, colors, hero, and reorder sections without writing code
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowPreview(!showPreview)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Eye className="h-4 w-4" />
            {showPreview ? 'Back to Editor' : 'Preview Page'}
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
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

      {showPreview ? (
        <LandingPageRenderer event={event} config={config} />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left: Template, Theme & Hero */}
          <div className="space-y-5">
            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
              <h3 className="text-sm font-semibold text-slate-900">Template &amp; Theme</h3>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Layout Template
                </label>
                <select
                  value={config.template}
                  onChange={(e) => setConfig({ ...config, template: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="modern">Modern (Centered Hero)</option>
                  <option value="classic">Classic (Left-Aligned Header)</option>
                </select>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Primary
                  </label>
                  <input
                    type="color"
                    value={config.theme?.primaryColor || '#4F46E5'}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        theme: { ...config.theme, primaryColor: e.target.value },
                      })
                    }
                    className="h-9 w-full cursor-pointer rounded border border-slate-300"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Background
                  </label>
                  <input
                    type="color"
                    value={config.theme?.backgroundColor || '#FFFFFF'}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        theme: { ...config.theme, backgroundColor: e.target.value },
                      })
                    }
                    className="h-9 w-full cursor-pointer rounded border border-slate-300"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Text
                  </label>
                  <input
                    type="color"
                    value={config.theme?.textColor || '#111827'}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        theme: { ...config.theme, textColor: e.target.value },
                      })
                    }
                    className="h-9 w-full cursor-pointer rounded border border-slate-300"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Font Family
                </label>
                <select
                  value={config.theme?.fontFamily || 'Inter'}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      theme: { ...config.theme, fontFamily: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="Inter">Inter (Sans)</option>
                  <option value="Georgia">Georgia (Serif)</option>
                  <option value="system-ui">System UI</option>
                  <option value="monospace">Monospace</option>
                </select>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
              <h3 className="text-sm font-semibold text-slate-900">Hero &amp; Highlights</h3>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Page Heading
                </label>
                <input
                  type="text"
                  value={config.hero?.heading || ''}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      hero: { ...config.hero, heading: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Subheading
                </label>
                <input
                  type="text"
                  value={config.hero?.subheading || ''}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      hero: { ...config.hero, subheading: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Custom Hero Banner
                </label>
                <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-slate-300 px-3 py-2 text-xs text-slate-600 hover:border-indigo-400">
                  <Upload className="h-4 w-4" />
                  <span>{config.hero?.bannerUrl ? 'Change Banner Image' : 'Upload Banner Image'}</span>
                  <input type="file" accept="image/*" onChange={handleBannerUpload} className="hidden" />
                </label>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Highlights
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newHighlight}
                    onChange={(e) => setNewHighlight(e.target.value)}
                    placeholder="e.g. Free Certificates"
                    className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newHighlight.trim()) return;
                      setConfig({
                        ...config,
                        hero: {
                          ...config.hero,
                          highlights: [...(config.hero?.highlights || []), newHighlight.trim()],
                        },
                      });
                      setNewHighlight('');
                    }}
                    className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white"
                  >
                    Add
                  </button>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {(config.hero?.highlights || []).map((h, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs text-indigo-700"
                    >
                      {h}
                      <button
                        type="button"
                        onClick={() =>
                          setConfig({
                            ...config,
                            hero: {
                              ...config.hero,
                              highlights: config.hero.highlights.filter((_, idx) => idx !== i),
                            },
                          })
                        }
                        className="ml-1 text-indigo-500 hover:text-indigo-900"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Sections Manager */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
              <span className="text-sm font-semibold text-slate-900">
                Page Sections ({config.sections.length})
              </span>
              <div className="flex items-center gap-2">
                <select
                  value={newSectionType}
                  onChange={(e) => setNewSectionType(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                >
                  <option value="about">About the Event</option>
                  <option value="schedule">Event Schedule</option>
                  <option value="speakers">Speakers / Guests</option>
                  <option value="sponsors">Sponsors</option>
                  <option value="venue">Venue Details</option>
                  <option value="faqs">FAQs</option>
                  <option value="contact">Contact Information</option>
                </select>
                <button
                  type="button"
                  onClick={addSection}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Section
                </button>
              </div>
            </div>

            {config.sections.map((section, index) => (
              <div
                key={section.id}
                className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 flex-1">
                    <input
                      type="checkbox"
                      checked={section.enabled !== false}
                      onChange={(e) =>
                        updateSectionField(index, (s) => ({
                          ...s,
                          enabled: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                    />
                    <input
                      type="text"
                      value={section.title}
                      onChange={(e) =>
                        updateSectionField(index, (s) => ({ ...s, title: e.target.value }))
                      }
                      className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1 text-sm font-semibold text-slate-900"
                    />
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium uppercase text-slate-600">
                      {section.type}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveSection(index, -1)}
                      disabled={index === 0}
                      className="rounded p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSection(index, 1)}
                      disabled={index === config.sections.length - 1}
                      className="rounded p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeSection(index)}
                      className="rounded p-1.5 text-red-500 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Section-specific editor */}
                {section.type === 'about' && (
                  <textarea
                    rows={3}
                    value={section.data?.content || ''}
                    onChange={(e) =>
                      updateSectionField(index, (s) => ({
                        ...s,
                        data: { ...s.data, content: e.target.value },
                      }))
                    }
                    placeholder="Write about the event..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                )}

                {section.type === 'venue' && (
                  <div className="grid gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      value={section.data?.venue || ''}
                      onChange={(e) =>
                        updateSectionField(index, (s) => ({
                          ...s,
                          data: { ...s.data, venue: e.target.value },
                        }))
                      }
                      placeholder="Venue / Meeting link"
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      value={section.data?.instructions || ''}
                      onChange={(e) =>
                        updateSectionField(index, (s) => ({
                          ...s,
                          data: { ...s.data, instructions: e.target.value },
                        }))
                      }
                      placeholder="Parking / Entry instructions"
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                )}

                {section.type === 'contact' && (
                  <div className="grid gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      value={section.data?.contactInfo || ''}
                      onChange={(e) =>
                        updateSectionField(index, (s) => ({
                          ...s,
                          data: { ...s.data, contactInfo: e.target.value },
                        }))
                      }
                      placeholder="Email / Phone"
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      value={section.data?.organizerDetails || ''}
                      onChange={(e) =>
                        updateSectionField(index, (s) => ({
                          ...s,
                          data: { ...s.data, organizerDetails: e.target.value },
                        }))
                      }
                      placeholder="Organizer details"
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                )}

                {(section.type === 'schedule' ||
                  section.type === 'speakers' ||
                  section.type === 'sponsors' ||
                  section.type === 'faqs') && (
                  <div className="space-y-2">
                    {(section.data?.items || []).map((item, itemIdx) => (
                      <div key={itemIdx} className="flex flex-wrap items-center gap-2">
                        {section.type === 'schedule' && (
                          <>
                            <input
                              type="text"
                              value={item.time || ''}
                              onChange={(e) =>
                                updateSectionField(index, (s) => {
                                  const items = [...(s.data?.items || [])];
                                  items[itemIdx] = { ...items[itemIdx], time: e.target.value };
                                  return { ...s, data: { ...s.data, items } };
                                })
                              }
                              placeholder="10:00 AM"
                              className="w-28 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                            />
                            <input
                              type="text"
                              value={item.title || ''}
                              onChange={(e) =>
                                updateSectionField(index, (s) => {
                                  const items = [...(s.data?.items || [])];
                                  items[itemIdx] = { ...items[itemIdx], title: e.target.value };
                                  return { ...s, data: { ...s.data, items } };
                                })
                              }
                              placeholder="Session title"
                              className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                            />
                          </>
                        )}
                        {section.type === 'speakers' && (
                          <>
                            <input
                              type="text"
                              value={item.name || ''}
                              onChange={(e) =>
                                updateSectionField(index, (s) => {
                                  const items = [...(s.data?.items || [])];
                                  items[itemIdx] = { ...items[itemIdx], name: e.target.value };
                                  return { ...s, data: { ...s.data, items } };
                                })
                              }
                              placeholder="Speaker name"
                              className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                            />
                            <input
                              type="text"
                              value={item.role || ''}
                              onChange={(e) =>
                                updateSectionField(index, (s) => {
                                  const items = [...(s.data?.items || [])];
                                  items[itemIdx] = { ...items[itemIdx], role: e.target.value };
                                  return { ...s, data: { ...s.data, items } };
                                })
                              }
                              placeholder="Role / Company"
                              className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                            />
                          </>
                        )}
                        {section.type === 'sponsors' && (
                          <>
                            <input
                              type="text"
                              value={item.name || ''}
                              onChange={(e) =>
                                updateSectionField(index, (s) => {
                                  const items = [...(s.data?.items || [])];
                                  items[itemIdx] = { ...items[itemIdx], name: e.target.value };
                                  return { ...s, data: { ...s.data, items } };
                                })
                              }
                              placeholder="Sponsor name"
                              className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                            />
                            <input
                              type="text"
                              value={item.tier || ''}
                              onChange={(e) =>
                                updateSectionField(index, (s) => {
                                  const items = [...(s.data?.items || [])];
                                  items[itemIdx] = { ...items[itemIdx], tier: e.target.value };
                                  return { ...s, data: { ...s.data, items } };
                                })
                              }
                              placeholder="Gold / Silver"
                              className="w-32 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                            />
                          </>
                        )}
                        {section.type === 'faqs' && (
                          <>
                            <input
                              type="text"
                              value={item.question || ''}
                              onChange={(e) =>
                                updateSectionField(index, (s) => {
                                  const items = [...(s.data?.items || [])];
                                  items[itemIdx] = { ...items[itemIdx], question: e.target.value };
                                  return { ...s, data: { ...s.data, items } };
                                })
                              }
                              placeholder="Question"
                              className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                            />
                            <input
                              type="text"
                              value={item.answer || ''}
                              onChange={(e) =>
                                updateSectionField(index, (s) => {
                                  const items = [...(s.data?.items || [])];
                                  items[itemIdx] = { ...items[itemIdx], answer: e.target.value };
                                  return { ...s, data: { ...s.data, items } };
                                })
                              }
                              placeholder="Answer"
                              className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                            />
                          </>
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            updateSectionField(index, (s) => ({
                              ...s,
                              data: {
                                ...s.data,
                                items: (s.data?.items || []).filter((_, i) => i !== itemIdx),
                              },
                            }))
                          }
                          className="rounded p-1 text-red-500 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() =>
                        updateSectionField(index, (s) => ({
                          ...s,
                          data: {
                            ...s.data,
                            items: [
                              ...(s.data?.items || []),
                              JSON.parse(JSON.stringify(SECTION_TEMPLATES[s.type].data.items[0])),
                            ],
                          },
                        }))
                      }
                      className="text-xs font-semibold text-indigo-600 hover:underline"
                    >
                      + Add item
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
