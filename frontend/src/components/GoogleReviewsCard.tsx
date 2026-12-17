import React, { useId } from 'react';
import { ExternalLink } from 'lucide-react';
import { Institute } from '../types';
import { getInstituteGoogleSummary } from '../data/googleReviewsMeta';

interface GoogleReviewsCardProps {
  institute: Institute;
}

function GoogleLogoIcon() {
  return (
    <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      />
    </svg>
  );
}

function GoogleStarRow({ rating, baseId }: { rating: number | null; baseId: string }) {
  const effectiveRating = rating ?? 0;

  return (
    <div
      className="flex items-center gap-0.5"
      aria-label={rating !== null ? `${rating.toFixed(1)} out of 5 stars` : 'Google rating on Maps'}
    >
      {[0, 1, 2, 3, 4].map((index) => {
        const fillPercent = Math.round(Math.max(0, Math.min(1, effectiveRating - index)) * 100);
        const gradientId = `${baseId}-star-${index}`;

        return (
          <svg
            key={index}
            viewBox="0 0 24 24"
            className="h-5 w-5 sm:h-6 sm:w-6 shrink-0"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset={`${fillPercent}%`} stopColor="#FBBC04" />
                <stop offset={`${fillPercent}%`} stopColor="#DADCE0" />
              </linearGradient>
            </defs>
            <path
              fill={`url(#${gradientId})`}
              d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
            />
          </svg>
        );
      })}
    </div>
  );
}

export default function GoogleReviewsCard({ institute }: GoogleReviewsCardProps) {
  const starBaseId = useId().replace(/:/g, '');
  const summary = getInstituteGoogleSummary(institute);

  return (
    <section
      id="sec-google-reviews"
      aria-labelledby="google-reviews-heading"
      className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-8"
    >
      <div className="mx-auto max-w-4xl">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="inline-flex items-center gap-2">
            <GoogleLogoIcon />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Google Reviews
            </span>
          </div>

          <a
            href={summary.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
          >
            <span>View on Google Maps</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="space-y-1.5">
          <h2
            id="google-reviews-heading"
            className="text-2xl font-medium tracking-tight text-slate-900 sm:text-[28px] sm:leading-snug"
          >
            {summary.displayName}
          </h2>

          {summary.subtitle && (
            <p className="text-sm text-slate-500 sm:text-base">
              {summary.subtitle}
            </p>
          )}

          {summary.rating !== null ? (
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <span className="text-lg font-medium text-slate-600 tabular-nums sm:text-xl">
                {summary.rating.toFixed(1)}
              </span>
              <GoogleStarRow rating={summary.rating} baseId={starBaseId} />
              {summary.reviewsCount && (
                <span className="text-lg font-normal text-slate-500 tabular-nums sm:text-xl">
                  ({summary.reviewsCount})
                </span>
              )}
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <GoogleStarRow rating={null} baseId={starBaseId} />
              <span className="text-sm font-medium text-slate-500 sm:text-base">
                Check live Google rating &amp; student reviews on Google Maps
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
