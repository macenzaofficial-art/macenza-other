import React from 'react';
import {
  Users,
  ArrowRight,
  Sparkles,
  Plus,
  FileText,
  CheckCircle2
} from 'lucide-react';

const RecentActivityAndActions = ({
  applications = [],
  jobs = [],
  onSelectCandidate,
  onOpenCreateJob,
  onNavigateTab
}) => {
  const recentApps = applications.slice(0, 5);

  const avatarPalette = [
    'bg-[#fce8e6] text-[#c43b3b]',
    'bg-[#e8f5ee] text-[#156b43]',
    'bg-[#eef2ff] text-[#37499e]',
    'bg-[#fef6e6] text-[#b4690e]',
    'bg-[#f1f5f3] text-[#14452f]',
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
      {/* Left: Recent Candidate Submissions List (8 cols) */}
      <div className="lg:col-span-8 bg-white rounded-[22px] border border-[#e6eae7] p-5 sm:p-7 shadow-[0_1px_3px_rgba(16,24,40,0.04)] transition-all">
        <div className="flex items-center justify-between pb-4 border-b border-[#eef1ef]">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-[#111815] tracking-tight flex items-center gap-2">
              <Users className="w-4 h-4 text-[#14452f]" /> Recent Candidate Submissions
            </h3>
            <p className="text-xs text-[#64706a] font-medium mt-0.5">
              Latest talent applying to open career opportunities
            </p>
          </div>
          <button
            onClick={() => onNavigateTab && onNavigateTab('Applications')}
            className="text-xs font-semibold text-[#14452f] hover:text-[#1f6e4a] px-3 py-1.5 rounded-full border border-[#dce2de] hover:bg-[#f4f7f5] flex items-center gap-1 cursor-pointer transition-colors"
          >
            View All ({applications.length}) <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="divide-y divide-[#f1f4f2] mt-2">
          {recentApps.map((app, idx) => {
            const jobTitle = app.jobId
              ? (typeof app.jobId === 'object' ? app.jobId.title : 'Position')
              : 'General Placement';

            const appliedDate = app.createdAt
              ? new Date(app.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
              : 'Recent';

            const initials = (app.candidateName || 'U')
              .split(' ')
              .map(n => n[0])
              .join('')
              .slice(0, 2)
              .toUpperCase();

            return (
              <div
                key={app._id || app.id}
                onClick={() => onSelectCandidate && onSelectCandidate(app)}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#f7f9f8] px-3 rounded-2xl transition-all cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full font-bold text-xs flex items-center justify-center shrink-0 ${avatarPalette[idx % avatarPalette.length]}`}>
                    {initials}
                  </div>
                  <div>
                    <h5 className="font-semibold text-[#111815] text-sm group-hover:text-[#14452f] transition-colors">
                      {app.candidateName}
                    </h5>
                    <p className="text-xs text-[#64706a] font-medium flex items-center gap-1.5">
                      <span>Applied for <strong className="font-semibold text-[#39453f]">{jobTitle}</strong></span>
                      <span>&bull;</span>
                      <span className="text-[#8a9690]">{appliedDate}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-auto">
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${app.status === 'Shortlisted' || app.status === 'Selected' || app.status === 'Hired'
                        ? 'bg-[#e8f5ee] text-[#156b43] border-[#c7e6d5]'
                        : app.status === 'Interview Scheduled'
                          ? 'bg-[#fef6e6] text-[#b4690e] border-[#f8e2b8]'
                          : app.status === 'Rejected'
                            ? 'bg-[#feecec] text-[#c43b3b] border-[#fad0d0]'
                            : 'bg-[#f1f5f3] text-[#47544e] border-[#dde3df]'
                      }`}
                  >
                    {app.status || 'Applied'}
                  </span>
                  <span className="text-xs font-semibold text-[#14452f] group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5">
                    Review <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            );
          })}

          {recentApps.length === 0 && (
            <div className="py-8 text-center text-[#8a9690] text-sm italic">
              No candidate submissions recorded yet.
            </div>
          )}
        </div>
      </div>

      {/* Right: Quick Hiring Actions (4 cols) - Dark Forest Green Featured Card */}
      <div className="lg:col-span-4 admin-fernly-featured rounded-[22px] p-6 text-white flex flex-col justify-between relative overflow-hidden">
        <div
          className="pointer-events-none absolute -right-12 -top-12 w-44 h-44 rounded-full border border-white/10"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-10 -bottom-12 w-36 h-36 rounded-full border border-white/10"
          aria-hidden="true"
        />

        <div className="relative z-10">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-emerald-200 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Fast Actions
            </span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          </div>

          <h3 className="text-xl font-bold text-white tracking-tight mb-2">
            Recruitment Command
          </h3>
          <p className="text-xs text-white/75 leading-relaxed mb-6">
            Quickly publish career roles, review candidate resumes, and manage recruitment pipeline velocity.
          </p>

          <div className="flex flex-col gap-2.5">
            <button
              onClick={() => onOpenCreateJob && onOpenCreateJob()}
              className="w-full flex items-center justify-between px-4 py-3 bg-white hover:bg-[#f2f7f4] rounded-full text-[#14452f] text-xs font-bold transition-all shadow-sm active:scale-98 cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Plus className="w-4 h-4" /> Create New Job Posting
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => onNavigateTab && onNavigateTab('Applications')}
              className="w-full flex items-center justify-between px-4 py-3 bg-white/12 hover:bg-white/20 border border-white/15 rounded-full text-white text-xs font-semibold transition-all active:scale-98 cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-200" /> Review All Applications
              </span>
              <span className="bg-white/20 text-white text-[10px] px-2.5 py-0.5 rounded-full font-bold">
                {applications.length}
              </span>
            </button>

            <button
              onClick={() => onNavigateTab && onNavigateTab('Resume Manager')}
              className="w-full flex items-center justify-between px-4 py-3 bg-white/12 hover:bg-white/20 border border-white/15 rounded-full text-white text-xs font-semibold transition-all active:scale-98 cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Users className="w-4 h-4 text-emerald-200" /> Resume Evaluator
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-emerald-200" />
            </button>
          </div>
        </div>

        <div className="relative z-10 mt-6 pt-4 border-t border-white/15 flex items-center justify-between text-[11px] text-white/75 font-medium">
          <span>Active Pipeline: {jobs.length} Roles</span>
          <span className="text-emerald-300 font-semibold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> System Operational
          </span>
        </div>
      </div>
    </div>
  );
};

export default RecentActivityAndActions;
