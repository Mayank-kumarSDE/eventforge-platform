import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from 'lucide-react';
import { getApiErrorMessage } from '../api/client';
import { getFormFieldsApi, updateFormFieldsApi } from '../api/events.api';

const FIELD_TYPES = [
  { value: 'short_text', label: 'Short Text' },
  { value: 'long_text', label: 'Long Text' },
  { value: 'email', label: 'Email' },
  { value: 'phone', label: 'Phone' },
  { value: 'number', label: 'Number' },
  { value: 'dropdown', label: 'Dropdown' },
  { value: 'radio', label: 'Radio Buttons' },
  { value: 'checkbox', label: 'Checkboxes' },
  { value: 'date', label: 'Date' },
];

const OPTION_TYPES = new Set(['dropdown', 'radio', 'checkbox']);

export default function FormBuilder({ eventId }) {
  const [fields, setFields] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    getFormFieldsApi(eventId)
      .then((data) =>
        setFields(
          data.map((f) => ({
            ...f,
            optionsText: Array.isArray(f.options) ? f.options.join(', ') : '',
          }))
        )
      )
      .catch((err) => setError(getApiErrorMessage(err, 'Failed to load form fields')))
      .finally(() => setLoading(false));
  }, [eventId]);

  const addField = () => {
    setFields([
      ...fields,
      {
        label: 'College / Company',
        field_type: 'short_text',
        is_required: false,
        optionsText: '',
        validation_rules: {},
      },
    ]);
  };

  const moveField = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= fields.length) return;
    const next = [...fields];
    [next[idx], next[target]] = [next[target], next[idx]];
    setFields(next);
  };

  const handleSave = async () => {
    setError('');
    setMessage('');
    setSaving(true);
    try {
      const payload = fields.map((f, index) => {
        const parsedOptions = OPTION_TYPES.has(f.field_type)
          ? (f.optionsText || '')
              .split(',')
              .map((o) => o.trim())
              .filter(Boolean)
          : null;

        return {
          label: f.label,
          field_type: f.field_type,
          is_required: Boolean(f.is_required),
          options: parsedOptions,
          validation_rules: f.validation_rules || null,
          sort_order: index,
        };
      });

      const saved = await updateFormFieldsApi(eventId, payload);
      setFields(
        saved.map((f) => ({
          ...f,
          optionsText: Array.isArray(f.options) ? f.options.join(', ') : '',
        }))
      );
      setMessage('Registration form fields saved!');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to save form fields'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="py-12 text-center text-sm text-slate-500">Loading form builder...</div>;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Dynamic Registration Form Builder</h2>
          <p className="text-xs text-slate-500">
            Full Name, Email, and Phone are always collected. Add any extra custom fields below.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={addField}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Plus className="h-4 w-4" />
            Add Field
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Form'}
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

      {fields.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-sm text-slate-600">
            No custom fields added yet. Click &ldquo;Add Field&rdquo; to collect college, branch, T-shirt size, etc.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {fields.map((field, index) => (
            <div
              key={index}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3"
            >
              <div className="grid gap-3 sm:grid-cols-12 sm:items-center">
                <div className="sm:col-span-5">
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Field Label *
                  </label>
                  <input
                    type="text"
                    value={field.label}
                    onChange={(e) => {
                      const next = [...fields];
                      next[index] = { ...next[index], label: e.target.value };
                      setFields(next);
                    }}
                    placeholder="e.g. College / University"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Field Type
                  </label>
                  <select
                    value={field.field_type}
                    onChange={(e) => {
                      const next = [...fields];
                      next[index] = { ...next[index], field_type: e.target.value };
                      setFields(next);
                    }}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    {FIELD_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2 sm:col-span-2 sm:pt-5">
                  <input
                    type="checkbox"
                    id={`req-${index}`}
                    checked={Boolean(field.is_required)}
                    onChange={(e) => {
                      const next = [...fields];
                      next[index] = { ...next[index], is_required: e.target.checked };
                      setFields(next);
                    }}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                  />
                  <label htmlFor={`req-${index}`} className="text-sm text-slate-700">
                    Required
                  </label>
                </div>

                <div className="flex items-center justify-end gap-1 sm:col-span-2 sm:pt-5">
                  <button
                    type="button"
                    onClick={() => moveField(index, -1)}
                    disabled={index === 0}
                    className="rounded p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveField(index, 1)}
                    disabled={index === fields.length - 1}
                    className="rounded p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setFields(fields.filter((_, i) => i !== index))}
                    className="rounded p-1.5 text-red-500 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {OPTION_TYPES.has(field.field_type) && (
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Options (comma-separated) *
                  </label>
                  <input
                    type="text"
                    value={field.optionsText || ''}
                    onChange={(e) => {
                      const next = [...fields];
                      next[index] = { ...next[index], optionsText: e.target.value };
                      setFields(next);
                    }}
                    placeholder="e.g. 1st Year, 2nd Year, 3rd Year, 4th Year"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
