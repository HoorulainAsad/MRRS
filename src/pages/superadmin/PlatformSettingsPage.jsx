import { useState } from 'react';
import { Save, Settings, ShieldCheck } from 'lucide-react';
import { useSession } from '../../hooks/useSession';
import { getPlatformSettings, updatePlatformSettings } from '../../services/platformService';

export function PlatformSettingsPage() {
  const { session } = useSession();
  const initial = getPlatformSettings(session);

  const [platformName, setPlatformName] = useState(initial.platformName);
  const [supportEmail, setSupportEmail] = useState(initial.supportEmail);
  const [defaultApprovalRequired, setDefaultApprovalRequired] = useState(initial.defaultApprovalRequired);
  const [allowSelfRegistration, setAllowSelfRegistration] = useState(initial.allowSelfRegistration);
  const [maintenanceBanner, setMaintenanceBanner] = useState(initial.maintenanceBanner);
  const [sessionTimeoutMinutes, setSessionTimeoutMinutes] = useState(String(initial.sessionTimeoutMinutes));
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const handleSave = (e) => {
    e.preventDefault();
    setFeedback({ type: '', message: '' });
    try {
      updatePlatformSettings(session, {
        platformName,
        supportEmail,
        defaultApprovalRequired,
        allowSelfRegistration,
        maintenanceBanner,
        sessionTimeoutMinutes: Number(sessionTimeoutMinutes),
      });
      setFeedback({ type: 'success', message: 'Platform settings saved and logged to audit trail.' });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    }
  };

  return (
    <div className="space-y-6 pb-10">
      <div data-guide-id="platform-settings-overview">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-secondary)] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)]">
          <Settings className="h-3.5 w-3.5" aria-hidden="true" />
          Platform Settings
        </span>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
          Global Platform Configuration
        </h1>
        <p className="mt-1 text-sm text-ink-500">
          Configure platform identity, default allocation approval policies, and security preferences.
        </p>
      </div>

      {feedback.message ? (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`rounded-xl border px-4 py-3 text-xs font-semibold ${
            feedback.type === 'error'
              ? 'border-[var(--error)]/40 bg-[var(--error-soft)] text-[var(--error)]'
              : 'border-[var(--text-primary)]/40 bg-[var(--success-soft)] text-[var(--text-primary)]'
          }`}
        >
          {feedback.message}
        </div>
      ) : null}

      <form data-guide-id="platform-settings-form" onSubmit={handleSave} className="max-w-2xl space-y-5 rounded-2xl border border-line bg-white p-6 shadow-soft">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy-900">Platform Name *</label>
            <input
              type="text"
              required
              value={platformName}
              onChange={(e) => setPlatformName(e.target.value)}
              className="w-full rounded-xl border border-line px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy-900">Support Email *</label>
            <input
              type="email"
              required
              value={supportEmail}
              onChange={(e) => setSupportEmail(e.target.value)}
              className="w-full rounded-xl border border-line px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-navy-900">Session Timeout (minutes)</label>
          <input
            type="number"
            min="5"
            max="480"
            value={sessionTimeoutMinutes}
            onChange={(e) => setSessionTimeoutMinutes(e.target.value)}
            className="w-40 rounded-xl border border-line px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-navy-900">Platform Notice Banner (optional)</label>
          <input
            type="text"
            value={maintenanceBanner}
            onChange={(e) => setMaintenanceBanner(e.target.value)}
            placeholder="e.g., Scheduled maintenance Sunday 02:00 UTC"
            className="w-full rounded-xl border border-line px-3 py-2 text-sm"
          />
        </div>

        <div data-guide-id="platform-settings-policies" className="space-y-3 border-t border-line pt-4">
          <label className="flex items-center gap-3 text-xs font-medium text-navy-900">
            <input
              type="checkbox"
              checked={defaultApprovalRequired}
              onChange={(e) => setDefaultApprovalRequired(e.target.checked)}
              className="accent-[var(--text-primary)]"
            />
            Require Company Admin approval by default on newly allocated spaces
          </label>

          <label className="flex items-center gap-3 text-xs font-medium text-navy-900">
            <input
              type="checkbox"
              checked={allowSelfRegistration}
              onChange={(e) => setAllowSelfRegistration(e.target.checked)}
              className="accent-[var(--text-primary)]"
            />
            Allow public company self-registration requests
          </label>
        </div>

        <div className="flex items-center justify-between border-t border-line pt-4">
          <span className="inline-flex items-center gap-1.5 text-xs text-ink-500">
            <ShieldCheck className="h-4 w-4 text-[var(--text-primary)]" />
            Changes are recorded in Activity Logs
          </span>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--text-primary)] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[var(--text-primary)]"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            Save Settings
          </button>
        </div>
      </form>
    </div>
  );
}
