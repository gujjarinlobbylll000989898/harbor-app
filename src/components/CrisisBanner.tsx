import React from 'react';
import { HeartHandshake, MailCheck, PhoneCall, ShieldAlert, X } from 'lucide-react';
import type { CrisisAlertResponse, StudentAccount } from '../types';
import { INDIAN_HELPLINES } from '../utils/helplines';

interface CrisisBannerProps {
  account: StudentAccount;
  alertStatus: CrisisAlertResponse | null;
  sendingAlert: boolean;
  onDismiss?: () => void;
  onOpenMentor: () => void;
}

export const CrisisBanner: React.FC<CrisisBannerProps> = ({
  account,
  alertStatus,
  sendingAlert,
  onDismiss,
  onOpenMentor,
}) => {
  const emailConfirmed =
    alertStatus?.mode === 'email_sent' || alertStatus?.mode === 'cooldown';

  return (
    <section
      role="alert"
      aria-live="assertive"
      className="rounded-2xl border border-amber-500/40 bg-amber-50/95 dark:bg-[#1C1610]/90 p-5 sm:p-6 space-y-4 shadow-sm"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-700 dark:text-[#F59E0B] flex items-center justify-center shrink-0 mt-0.5">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#182226] dark:text-[#FEF3C7]">
              You do not have to go through this alone—free, confidential support is available right now.
            </h3>
            <p className="text-xs sm:text-sm text-[#475569] dark:text-[#D6C7B2] mt-1 leading-relaxed">
              Please reach out to a trained counselor on one of the verified 24×7 Indian helplines below, or call someone you trust.
            </p>
          </div>
        </div>

        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Close safety panel"
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#182226] dark:hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Verified Indian Helplines */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {INDIAN_HELPLINES.map((line) => (
          <a
            key={line.id}
            href={line.dialHref}
            className={`group block rounded-xl p-3.5 border transition-all ${
              line.priority === 'urgent'
                ? 'bg-rose-500/10 border-rose-500/30 hover:border-rose-500/60'
                : 'bg-white/80 dark:bg-black/25 border-black/10 dark:border-white/10 hover:border-[#0F766E]/50 dark:hover:border-[#2DD4BF]/50'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#182226] dark:text-[#ECF2F7]">
                {line.name}
              </span>
              <PhoneCall className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF] shrink-0" />
            </div>
            <div className="font-mono text-lg font-semibold text-[#0F766E] dark:text-[#2DD4BF] mt-1 tabular-nums">
              {line.number}
            </div>
            <div className="text-[11px] text-[#526066] dark:text-[#94A3B8] mt-0.5">
              {line.availability}
            </div>
          </a>
        ))}
      </div>

      {/* Trusted Contact & EmailJS Alert Confirmation */}
      <div className="pt-3 border-t border-amber-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-start gap-2 text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
          {emailConfirmed && !sendingAlert && (
            <MailCheck className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF] shrink-0 mt-0.5" />
          )}
          <span>
            {sendingAlert ? (
              'Sending a quiet safety notification to your trusted contact...'
            ) : alertStatus ? (
              alertStatus.message
            ) : (
              <>
                Your trusted contact on file:{' '}
                <strong className="text-[#182226] dark:text-white">
                  {account.emergencyContactName}
                </strong>
                {account.emergencyContactPhone ? ` (${account.emergencyContactPhone})` : ''}.
              </>
            )}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {account.emergencyContactPhone && (
            <a
              href={`tel:${account.emergencyContactPhone.replace(/[^\d+]/g, '')}`}
              className="px-3.5 py-2 rounded-lg font-semibold bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#061217] hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              Call Trusted Contact
            </a>
          )}
          <button
            type="button"
            onClick={onOpenMentor}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-semibold border border-black/15 dark:border-white/15 text-[#182226] dark:text-[#ECF2F7] hover:bg-black/5 dark:hover:bg-white/5 transition-colors whitespace-nowrap cursor-pointer"
          >
            <HeartHandshake className="w-3.5 h-3.5" />
            <span>Mentor Handoff</span>
          </button>
        </div>
      </div>
    </section>
  );
};
