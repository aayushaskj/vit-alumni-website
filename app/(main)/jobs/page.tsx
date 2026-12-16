'use client';

import { useEffect, useMemo, useState } from 'react';
import { useAuth, useUser } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Loader2,
  Search,
  Briefcase,
  MapPin,
  DollarSign,
  Calendar,
  Plus,
  ExternalLink,
  X,
} from 'lucide-react';
import ExternalJobsFeed from '@/components/ExternalJobsFeed';

interface Job {
  id: string;
  title: string;
  company: string;
  companyLogoUrl: string | null;
  location: string | null;
  isRemote: boolean;
  jobType: 'full-time' | 'part-time' | 'contract' | 'internship';
  experienceMin: number | null;
  experienceMax: number | null;
  salaryMin: number | null;
  salaryMax: number | null;
  salaryCurrency: string | null;
  description: string;
  requiredSkills: string[];
  applyUrl: string | null;
  acceptsReferrals: boolean;
  createdAt: string;
  postedBy: string;
  posterName: string | null;
  posterPhoto: string | null;
  posterCompany: string | null;
  posterPosition: string | null;
}

const PAGE_SIZE = 12;

function parseIntOrNull(v: string): number | null {
  if (!v) return null;
  const n = parseInt(v, 10);
  return Number.isFinite(n) ? n : null;
}

export default function JobsPage() {
  const { isLoaded, isSignedIn } = useUser();
  const { getToken } = useAuth();
  const router = useRouter();

  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [page, setPage] = useState(1);

  const [showReferralModal, setShowReferralModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [referralMessage, setReferralMessage] = useState('');
  const [referralResumeUrl, setReferralResumeUrl] = useState('');
  const [referralSubmitting, setReferralSubmitting] = useState(false);
  const [referralError, setReferralError] = useState<string | null>(null);
  const [referralSuccess, setReferralSuccess] = useState(false);

  const [showPostModal, setShowPostModal] = useState(false);
  const [postFormData, setPostFormData] = useState({
    title: '',
    company: '',
    location: '',
    isRemote: false,
    jobType: 'full-time' as const,
    salaryMin: '',
    salaryMax: '',
    salaryCurrency: 'INR',
    description: '',
    applyUrl: '',
    requiredSkills: '',
  });
  const [postSubmitting, setPostSubmitting] = useState(false);
  const [postError, setPostError] = useState<string | null>(null);

  // Removed forced redirect — now browsable when logged out

  useEffect(() => {
    if (!isLoaded) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const token = isSignedIn ? await getToken() : null;
        const res = await fetch('/api/jobs', {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!res.ok) throw new Error(`Failed to load jobs (${res.status})`);
        const data = await res.json();
        const list: Job[] = Array.isArray(data) ? data : Array.isArray(data?.jobs) ? data.jobs : [];
        if (!cancelled) setJobs(list);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Failed to load jobs');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [isLoaded, isSignedIn, getToken]);

  const filtered = useMemo(() => {
    let list = jobs;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter((j) =>
        [j.title, j.company, j.description]
          .filter(Boolean)
          .some((v) => v!.toLowerCase().includes(q))
      );
    }
    if (typeFilter) list = list.filter((j) => j.jobType === typeFilter);
    return list;
  }, [jobs, search, typeFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleReferralOpen = (job: Job) => {
    if (!isSignedIn) {
      router.push(`/login?redirect_url=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    setSelectedJob(job);
    setReferralMessage('');
    setReferralResumeUrl('');
    setReferralError(null);
    setReferralSuccess(false);
    setShowReferralModal(true);
  };

  const handleReferralSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob) return;
    if (referralMessage.trim().length < 20) {
      setReferralError('Tell them a little more — at least 20 characters.');
      return;
    }
    setReferralSubmitting(true);
    setReferralError(null);
    try {
      const token = await getToken();
      const res = await fetch('/api/referrals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          referrerId: selectedJob.postedBy,
          jobId: selectedJob.id,
          company: selectedJob.company,
          positionTitle: selectedJob.title,
          message: referralMessage.trim(),
          ...(referralResumeUrl.trim() ? { resumeUrl: referralResumeUrl.trim() } : {}),
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        if (res.status === 409) {
          throw new Error(err.error || 'You already have a pending referral request for this role.');
        }
        throw new Error(err.error || `Request failed (${res.status})`);
      }
      setReferralSuccess(true);
    } catch (e) {
      setReferralError(e instanceof Error ? e.message : 'Failed to submit referral request');
    } finally {
      setReferralSubmitting(false);
    }
  };

  const handlePostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPostSubmitting(true);
    setPostError(null);
    try {
      const token = await getToken();
      const res = await fetch('/api/jobs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          title: postFormData.title.trim(),
          company: postFormData.company.trim(),
          location: postFormData.location.trim() || null,
          isRemote: postFormData.isRemote,
          jobType: postFormData.jobType,
          salaryMin: parseIntOrNull(postFormData.salaryMin),
          salaryMax: parseIntOrNull(postFormData.salaryMax),
          salaryCurrency: postFormData.salaryCurrency || 'INR',
          description: postFormData.description.trim(),
          requiredSkills: postFormData.requiredSkills
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          applyUrl: postFormData.applyUrl.trim() || null,
          acceptsReferrals: true,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `Failed to post job (${res.status})`);
      }
      const raw = await res.json();
      const newJob: Job = {
        posterName: null, posterPhoto: null, posterCompany: null, posterPosition: null,
        companyLogoUrl: null, requiredSkills: [], acceptsReferrals: true,
        ...raw,
      };
      setJobs((prev) => [newJob, ...prev]);
      setShowPostModal(false);
      setPostFormData({
        title: '',
        company: '',
        location: '',
        isRemote: false,
        jobType: 'full-time',
        salaryMin: '',
        salaryMax: '',
        salaryCurrency: 'INR',
        description: '',
        applyUrl: '',
        requiredSkills: '',
      });
    } catch (e) {
      setPostError(e instanceof Error ? e.message : 'Failed to post job');
    } finally {
      setPostSubmitting(false);
    }
  };

  if (!isLoaded || loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-1">Jobs & Internships</h1>
          <p className="text-gray-600">
            Openings aggregated from company job boards, plus roles posted by VIT alumni.
          </p>
        </div>
        <button
          onClick={() => {
            if (!isSignedIn) {
              router.push(`/login?redirect_url=${encodeURIComponent(window.location.pathname)}`);
            } else {
              setShowPostModal(true);
            }
          }}
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          Post a job
        </button>
      </div>

      {/* Live external openings */}
      <ExternalJobsFeed />

      {/* Posted by VIT alumni */}
      <div className="mb-4">
        <h2 className="text-xl font-semibold text-gray-900 mb-1">
          Posted by VIT alumni
        </h2>
        <p className="text-sm text-gray-600">
          {jobs.length === 0
            ? 'No alumni-posted jobs right now. Be the first to post one.'
            : `${filtered.length} job${filtered.length === 1 ? '' : 's'} from fellow VITians${
                jobs.length === filtered.length ? '' : ` (of ${jobs.length} total)`
              }, posted in the last 45 days.`}
        </p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6 flex flex-col md:flex-row gap-3 md:items-center">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            value={search}
            onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by title, company, or keywords…"
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => { setTypeFilter(e.target.value); setPage(1); }}
          className="px-3 py-2 rounded-lg border border-gray-300 text-sm bg-white"
        >
          <option value="">All types</option>
          <option value="full-time">Full-time</option>
          <option value="part-time">Part-time</option>
          <option value="contract">Contract</option>
          <option value="internship">Internship</option>
        </select>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-6">
          {error}
        </div>
      )}

      {!error && filtered.length === 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-10 text-center">
          <Briefcase className="w-10 h-10 text-gray-400 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-gray-900 mb-1">No jobs found</h3>
          <p className="text-gray-600 text-sm max-w-md mx-auto mb-4">
            {jobs.length === 0
              ? 'No alumni-posted jobs right now. Be the first to share an opportunity!'
              : 'Try a different search or filter.'}
          </p>
          <button
            onClick={() => {
              if (!isSignedIn) {
                router.push(`/login?redirect_url=${encodeURIComponent(window.location.pathname)}`);
              } else {
                setShowPostModal(true);
              }
            }}
            className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg text-sm font-medium"
          >
            Post a job
          </button>
        </div>
      )}

      {pageItems.length > 0 && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
            {pageItems.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                onReferral={() => handleReferralOpen(job)}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600">Page {page} of {totalPages}</p>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-3 py-1.5 rounded-lg border border-gray-300 text-sm disabled:opacity-50 hover:bg-gray-50"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-3 py-1.5 rounded-lg border border-gray-300 text-sm disabled:opacity-50 hover:bg-gray-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {showReferralModal && selectedJob && (
        <Modal onClose={() => setShowReferralModal(false)}>
          <div className="w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Request a referral</h2>
              <button
                onClick={() => setShowReferralModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-gray-600 mb-4">
              Asking <strong>{selectedJob.posterName || 'this alumni'}</strong> to refer you for{' '}
              <strong>{selectedJob.title}</strong> at <strong>{selectedJob.company}</strong>.
            </p>

            {referralSuccess ? (
              <div className="space-y-4">
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
                  <strong>Request sent.</strong> Track its status under Referrals — you&apos;ll be notified when they respond.
                </div>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowReferralModal(false)}
                    className="flex-1 px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    Close
                  </button>
                  <Link
                    href="/referrals"
                    className="flex-1 inline-flex items-center justify-center px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium"
                  >
                    View my referrals
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleReferralSubmit} className="space-y-4">
                {referralError && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                    {referralError}
                  </div>
                )}

                <label className="block">
                  <span className="text-sm font-medium text-gray-700 mb-1 block">Message *</span>
                  <textarea
                    value={referralMessage}
                    onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setReferralMessage(e.target.value)}
                    placeholder="Tell them why you're interested and a bit about yourself…"
                    required
                    minLength={20}
                    maxLength={2000}
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white min-h-[120px]"
                  />
                </label>

                <label className="block">
                  <span className="text-sm font-medium text-gray-700 mb-1 block">Resume URL (optional)</span>
                  <input
                    type="url"
                    value={referralResumeUrl}
                    onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setReferralResumeUrl(e.target.value)}
                    placeholder="https://example.com/resume.pdf"
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                  />
                </label>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowReferralModal(false)}
                    className="flex-1 px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={referralSubmitting}
                    className="flex-1 inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium"
                  >
                    {referralSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                    {referralSubmitting ? 'Sending…' : 'Send request'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </Modal>
      )}

      {showPostModal && (
        <Modal onClose={() => setShowPostModal(false)}>
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Post a new job</h2>
              <button
                onClick={() => setShowPostModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePostSubmit} className="space-y-4">
              {postError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                  {postError}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  label="Job title *"
                  value={postFormData.title}
                  onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setPostFormData({ ...postFormData, title: e.target.value })}
                  placeholder="Senior Software Engineer"
                  required
                />
                <FormField
                  label="Company *"
                  value={postFormData.company}
                  onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setPostFormData({ ...postFormData, company: e.target.value })}
                  placeholder="Acme Corp"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  label="Location"
                  value={postFormData.location}
                  onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setPostFormData({ ...postFormData, location: e.target.value })}
                  placeholder="Bangalore, India"
                />
                <label className="block">
                  <span className="text-sm font-medium text-gray-700 mb-1 block">Job type *</span>
                  <select
                    value={postFormData.jobType}
                    onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setPostFormData({ ...postFormData, jobType: e.target.value as any })}
                    className={inputCls}
                  >
                    <option value="full-time">Full-time</option>
                    <option value="part-time">Part-time</option>
                    <option value="contract">Contract</option>
                    <option value="internship">Internship</option>
                  </select>
                </label>
              </div>

              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={postFormData.isRemote}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPostFormData({ ...postFormData, isRemote: e.target.checked })}
                  className="w-4 h-4 rounded border-gray-300"
                />
                <span className="text-sm font-medium text-gray-700">Remote position</span>
              </label>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                  label="Salary min"
                  type="number"
                  value={postFormData.salaryMin}
                  onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setPostFormData({ ...postFormData, salaryMin: e.target.value })}
                  placeholder="50000"
                />
                <FormField
                  label="Salary max"
                  type="number"
                  value={postFormData.salaryMax}
                  onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setPostFormData({ ...postFormData, salaryMax: e.target.value })}
                  placeholder="120000"
                />
                <FormField
                  label="Currency"
                  value={postFormData.salaryCurrency}
                  onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setPostFormData({ ...postFormData, salaryCurrency: e.target.value })}
                  placeholder="INR"
                />
              </div>

              <label className="block">
                <span className="text-sm font-medium text-gray-700 mb-1 block">Description *</span>
                <textarea
                  value={postFormData.description}
                  onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setPostFormData({ ...postFormData, description: e.target.value })}
                  placeholder="Describe the role, responsibilities, and requirements…"
                  required
                  minLength={20}
                  maxLength={10000}
                  className={`${inputCls} min-h-[150px]`}
                />
              </label>

              <FormField
                label="Application URL"
                type="url"
                value={postFormData.applyUrl}
                onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setPostFormData({ ...postFormData, applyUrl: e.target.value })}
                placeholder="https://example.com/apply"
              />

              <FormField
                label="Required skills (comma-separated)"
                value={postFormData.requiredSkills}
                onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setPostFormData({ ...postFormData, requiredSkills: e.target.value })}
                placeholder="React, TypeScript, Node.js"
              />

              <div className="flex gap-3 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowPostModal(false)}
                  className="flex-1 px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={postSubmitting}
                  className="flex-1 inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium"
                >
                  {postSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  {postSubmitting ? 'Posting…' : 'Post job'}
                </button>
              </div>
            </form>
          </div>
        </Modal>
      )}
    </div>
  );
}

function JobCard({
  job,
  onReferral,
}: {
  job: Job;
  onReferral: () => void;
}) {
  const daysAgo = Math.floor(
    (Date.now() - new Date(job.createdAt).getTime()) / (1000 * 60 * 60 * 24)
  );

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-1">{job.title}</h3>
          <p className="text-sm text-gray-600">{job.company}</p>
        </div>
        <span className="text-xs px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-medium">
          {job.jobType === 'full-time' && 'Full-time'}
          {job.jobType === 'part-time' && 'Part-time'}
          {job.jobType === 'contract' && 'Contract'}
          {job.jobType === 'internship' && 'Internship'}
        </span>
      </div>

      <div className="space-y-2 text-sm text-gray-600 mb-4">
        {(job.location || job.isRemote) && (
          <div className="flex items-center gap-1.5">
            <MapPin className="w-4 h-4 flex-shrink-0" />
            <span>
              {job.isRemote ? 'Remote' : job.location || 'Location not specified'}
            </span>
          </div>
        )}
        {(job.salaryMin || job.salaryMax) && (
          <div className="flex items-center gap-1.5">
            <DollarSign className="w-4 h-4 flex-shrink-0" />
            <span>
              {job.salaryMin && job.salaryMax
                ? `${job.salaryCurrency || 'INR'} ${job.salaryMin.toLocaleString()} - ${job.salaryMax.toLocaleString()}`
                : job.salaryMin
                ? `${job.salaryCurrency || 'INR'} ${job.salaryMin.toLocaleString()}+`
                : 'Negotiable'}
            </span>
          </div>
        )}
        {daysAgo >= 0 && (
          <div className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4 flex-shrink-0" />
            <span>
              {daysAgo === 0 ? 'Posted today' : daysAgo === 1 ? '1 day ago' : `${daysAgo} days ago`}
            </span>
          </div>
        )}
      </div>

      {job.posterName && (
        <p className="text-xs text-gray-500 mb-4">
          Posted by <strong>{job.posterName}</strong>
          {job.posterPosition && ` · ${job.posterPosition}`}
        </p>
      )}

      <div className="flex gap-2 pt-3 border-t border-gray-100">
        {job.applyUrl ? (
          <a
            href={job.applyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-sm font-medium"
          >
            <ExternalLink className="w-4 h-4" />
            Apply
          </a>
        ) : (
          <button
            disabled
            className="flex-1 inline-flex items-center justify-center gap-1.5 bg-gray-100 text-gray-400 px-3 py-2 rounded-lg text-sm font-medium cursor-not-allowed"
          >
            <ExternalLink className="w-4 h-4" />
            Apply
          </button>
        )}
        {job.acceptsReferrals && (
          <button
            onClick={onReferral}
            className="flex-1 px-3 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Request referral
          </button>
        )}
      </div>
    </div>
  );
}

function Modal({
  onClose,
  children,
}: {
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-xl shadow-xl p-6 max-h-[90vh] overflow-y-auto">
        {children}
      </div>
    </div>
  );
}

function FormField({
  label,
  ...props
}: {
  label: string;
  [key: string]: any;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-gray-700 mb-1 block">{label}</span>
      <input className={inputCls} {...props} />
    </label>
  );
}

const inputCls =
  'w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white';
