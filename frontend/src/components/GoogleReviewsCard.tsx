import React, { useEffect, useId, useState } from 'react';
import { ExternalLink, MessageSquarePlus, Send, Star, User } from 'lucide-react';
import { Institute, Review } from '../types';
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

  const [studentReviews, setStudentReviews] = useState<Review[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [authorName, setAuthorName] = useState('');
  const [authorEmail, setAuthorEmail] = useState('');
  const [rating, setRating] = useState<number>(0);
  const [hoveredRating, setHoveredRating] = useState<number | null>(null);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    let active = true;

    const loadReviews = async () => {
      setLoadingReviews(true);
      try {
        const res = await fetch(`/api/reviews/${encodeURIComponent(institute.id)}`);
        if (!res.ok) return;
        const data: unknown = await res.json();
        if (active && Array.isArray(data)) {
          setStudentReviews(data);
        }
      } catch (err) {
        console.error('Error loading student reviews:', err);
      } finally {
        if (active) setLoadingReviews(false);
      }
    };

    loadReviews();
    return () => {
      active = false;
    };
  }, [institute.id]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = authorName.trim();
    const cleanEmail = authorEmail.trim().toLowerCase();
    const cleanComment = comment.trim();
    if (rating < 1 || rating > 5) {
      setSubmitError('Please select a star rating (1 to 5 stars).');
      return;
    }
    if (!cleanName || !cleanEmail || !cleanComment) {
      setSubmitError('Please enter your name, email, and review.');
      return;
    }

    setSubmitting(true);
    setSubmitError('');
    setSubmitSuccess(false);

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instituteId: institute.id,
          authorName: cleanName,
          authorEmail: cleanEmail,
          rating,
          comment: cleanComment
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Unable to submit your review.');
      }

      setStudentReviews((prev) => [data as Review, ...prev]);
      setAuthorName('');
      setAuthorEmail('');
      setComment('');
      setRating(0);
      setSubmitSuccess(true);
      setTimeout(() => setSubmitSuccess(false), 5000);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to submit your review. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const averageStudentRating =
    studentReviews.length > 0
      ? (studentReviews.reduce((sum, item) => sum + Number(item.rating || 0), 0) / studentReviews.length).toFixed(1)
      : null;

  const activeStarPreview = hoveredRating ?? rating;

  return (
    <section
      id="sec-google-reviews"
      aria-labelledby="google-reviews-heading"
      className="grid gap-6 lg:grid-cols-2 lg:items-start"
    >
      {/* Column 1: Google Reviews Summary Card (as-is) */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-8">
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

      {/* Column 2: Student Personal Review & Rating Section */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="inline-flex items-center gap-2">
            <MessageSquarePlus className="h-5 w-5 text-orange-500" aria-hidden="true" />
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-800">
              Write a Student Review
            </h3>
          </div>

          {averageStudentRating && (
            <span className="inline-flex items-center gap-1 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" aria-hidden="true" />
              <span>{averageStudentRating}</span>
              <span className="text-amber-700/80">
                ({studentReviews.length} {studentReviews.length === 1 ? 'review' : 'reviews'})
              </span>
            </span>
          )}
        </div>

        <form onSubmit={handleSubmitReview} className="space-y-4">
          <div>
            <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
              Your Rating *
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <div
                className="flex items-center gap-1"
                role="radiogroup"
                aria-label="Rate this college from 1 to 5 stars"
              >
                {[1, 2, 3, 4, 5].map((starValue) => {
                  const active = starValue <= activeStarPreview;
                  return (
                    <button
                      key={starValue}
                      type="button"
                      role="radio"
                      aria-checked={rating === starValue}
                      aria-label={`${starValue} ${starValue === 1 ? 'star' : 'stars'}`}
                      onClick={() => {
                        setRating(starValue);
                        if (submitError) setSubmitError('');
                      }}
                      onMouseEnter={() => setHoveredRating(starValue)}
                      onMouseLeave={() => setHoveredRating(null)}
                      className="rounded-lg p-1 transition hover:scale-110 focus-visible:outline-2 focus-visible:outline-orange-500 cursor-pointer"
                    >
                      <Star
                        className={`h-6 w-6 transition-colors ${
                          active ? 'fill-[#FBBC04] text-[#FBBC04]' : 'fill-[#DADCE0] text-[#DADCE0]'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
              <span className="text-xs font-bold text-slate-600">
                {activeStarPreview > 0
                  ? `${activeStarPreview} / 5 ${activeStarPreview === 1 ? 'Star' : 'Stars'}`
                  : 'Select rating'}
              </span>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="student-review-name"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600"
              >
                Your Name *
              </label>
              <input
                id="student-review-name"
                type="text"
                required
                maxLength={120}
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Enter your name"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              />
            </div>

            <div>
              <label
                htmlFor="student-review-email"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600"
              >
                Your Email *
              </label>
              <input
                id="student-review-email"
                type="email"
                required
                maxLength={180}
                value={authorEmail}
                onChange={(e) => setAuthorEmail(e.target.value)}
                placeholder="Enter your email address"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="student-review-comment"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600"
            >
              Personal Review *
            </label>
            <textarea
              id="student-review-comment"
              required
              rows={3}
              maxLength={2000}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={`Share your experience at ${institute.name}...`}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
            />
          </div>

          {submitError && (
            <p className="text-xs font-semibold text-rose-600" role="alert">
              {submitError}
            </p>
          )}

          {submitSuccess && (
            <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800" role="status">
              Thank you! Your review has been published.
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>{submitting ? 'Submitting Review...' : 'Submit Review'}</span>
          </button>
        </form>

        {/* Published Student Reviews */}
        <div className="mt-6 border-t border-slate-100 pt-5">
          <h4 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-slate-500">
            Student Reviews ({studentReviews.length})
          </h4>

          {loadingReviews ? (
            <p className="text-xs text-slate-400">Loading student reviews...</p>
          ) : studentReviews.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-4 text-center text-xs text-slate-500">
              No student reviews yet. Be the first to rate and review this college!
            </p>
          ) : (
            <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
              {studentReviews.map((review) => (
                <article
                  key={review.id}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-orange-100 text-orange-700">
                        <User className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-xs font-bold text-slate-900">{review.authorName}</p>
                        <p className="text-[10px] text-slate-400">
                          {review.createdAt ? new Date(review.createdAt).toLocaleDateString('en-IN') : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-0.5" aria-label={`${review.rating} out of 5 stars`}>
                      {[1, 2, 3, 4, 5].map((starValue) => (
                        <Star
                          key={starValue}
                          className={`h-3.5 w-3.5 ${
                            starValue <= review.rating
                              ? 'fill-[#FBBC04] text-[#FBBC04]'
                              : 'fill-[#DADCE0] text-[#DADCE0]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-slate-700">
                    {review.comment}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
