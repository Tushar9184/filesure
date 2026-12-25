import { useState } from 'react';
import StatusBadge from './StatusBadge';
import { formatIncorporationDate, formatInr } from '../utils/formatters';

export default function CompanyCard({ entry }) {
  const company = entry?.item ?? entry;
  const matchType = entry?.matchType;
  const matchReason = entry?.matchReason;
  const [copied, setCopied] = useState(false);

  const isOldNameMatch =
    matchType === 'exact_old_name' ||
    matchType === 'partial_old_name' ||
    matchType === 'fuzzy_old_name';

  const handleCopyCin = async () => {
    if (!company.company_number || !navigator?.clipboard) return;
    try {
      await navigator.clipboard.writeText(company.company_number);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  return (
    <article className="bg-surface border border-border hover:border-border-strong rounded-xl p-4 sm:p-5 shadow-card hover:shadow-card-hover transition-all">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
        <h2 className="text-base sm:text-[17px] font-semibold text-ink tracking-tight leading-snug">
          {company.name}
        </h2>
        <StatusBadge status={company.status} />
      </div>

      {(company.old_name || matchReason) && (
        <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
          {company.old_name && (
            <p className="text-ink-secondary">
              <span className="font-medium text-ink-muted">Formerly:</span>{' '}
              <span className={isOldNameMatch ? 'font-medium text-ink' : ''}>
                {company.old_name}
              </span>
            </p>
          )}
          {matchReason && (
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium border ${
                isOldNameMatch
                  ? 'bg-status-liquidation-bg text-status-liquidation-text border-status-liquidation-border'
                  : 'bg-forest-50 text-forest-800 border-forest-200'
              }`}
            >
              {matchReason}
            </span>
          )}
        </div>
      )}

      <dl className="mt-3.5 grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-2.5 text-xs sm:text-sm">
        <div className="col-span-2 sm:col-span-1">
          <dt className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
            CIN / Company No.
          </dt>
          <dd className="mt-0.5 flex items-center gap-1.5 font-mono text-xs sm:text-[13px] text-ink">
            <span className="truncate">{company.company_number || '—'}</span>
            {company.company_number && (
              <button
                type="button"
                onClick={handleCopyCin}
                aria-label={`Copy CIN ${company.company_number} for ${company.name}`}
                className="text-[11px] font-sans font-medium text-forest-700 hover:text-forest-900 px-1.5 py-0.5 rounded bg-forest-50 hover:bg-forest-100 transition-colors shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-600"
              >
                <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
              </button>
            )}
          </dd>
        </div>

        <div>
          <dt className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
            State
          </dt>
          <dd className="mt-0.5 font-medium text-ink">{company.state || '—'}</dd>
        </div>

        <div>
          <dt className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
            Incorporated
          </dt>
          <dd className="mt-0.5 text-ink tabular-nums">
            {formatIncorporationDate(company.incorporated)}
          </dd>
        </div>

        <div>
          <dt className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
            Paid-up Capital
          </dt>
          <dd className="mt-0.5 font-medium text-ink tabular-nums">
            {formatInr(company.paid_up_capital_inr)}
          </dd>
        </div>
      </dl>
    </article>
  );
}
