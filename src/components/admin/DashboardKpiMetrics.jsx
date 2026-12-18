import React from 'react';
import {
  Briefcase,
  Users,
  FileText,
  UserCheck,
  Clock,
  CheckCircle2,
  ArrowUpRight
} from 'lucide-react';

const DashboardKpiMetrics = ({ jobs = [], applications = [], onSelectTab }) => {
  const totalJobs = jobs.length;
  const activeJobs = jobs.filter(j => (j.status || '').toLowerCase() === 'active').length;
  const totalOpenings = jobs.reduce((sum, j) => sum + (parseInt(j.openings, 10) || 1), 0);

  const totalApps = applications.length;
  const newApps = applications.filter(a => !a.status || a.status === 'Applied' || a.status === 'New').length;
  const shortlistedApps = applications.filter(a => a.status === 'Shortlisted').length;
  const scheduledApps = applications.filter(a => a.status === 'Interview Scheduled').length;
  const selectedApps = applications.filter(a => a.status === 'Selected' || a.status === 'Hired').length;
  const rejectedApps = applications.filter(a => a.status === 'Rejected').length;

  const shortlistRate = totalApps > 0 ? ((shortlistedApps / totalApps) * 100).toFixed(0) : 0;
  const hireRate = totalApps > 0 ? ((selectedApps / totalApps) * 100).toFixed(0) : 0;
  const candidateToJobRatio = totalJobs > 0 ? (totalApps / totalJobs).toFixed(1) : 0;

  const kpis = [
    {
      id: 'jobs',
      title: 'Active Jobs',
      value: activeJobs,
      subValue: `${totalJobs} total (${totalOpenings} openings)`,
      badge: `${totalOpenings} Openings`,
      featured: true,
      icon: Briefcase,
      tab: 'Jobs'
    },
    {
      id: 'applications',
      title: 'Total Applications',
      value: totalApps,
      subValue: `${candidateToJobRatio} avg / role`,
      badge: '+18% this month',
      badgeColor: 'bg-[#eaf3ee] text-[#156b43] border-[#cfe4d8]',
      icon: Users,
      tab: 'Applications'
    },
    {
      id: 'pending',
      title: 'Action Needed',
      value: newApps,
      subValue: 'Awaiting profile review',
      badge: newApps > 0 ? 'Pending review' : 'All clear',
      badgeColor: newApps > 0
        ? 'bg-[#fef6e6] text-[#b4690e] border-[#f8e2b8]'
        : 'bg-[#eaf3ee] text-[#156b43] border-[#cfe4d8]',
      icon: FileText,
      tab: 'Applications'
    },
    {
      id: 'shortlisted',
      title: 'Shortlisted',
      value: shortlistedApps,
      subValue: `${shortlistRate}% qualification`,
      badge: `${shortlistRate}% rate`,
      badgeColor: 'bg-[#eaf3ee] text-[#156b43] border-[#cfe4d8]',
      icon: UserCheck,
      tab: 'Applications'
    },
    {
      id: 'interviews',
      title: 'Interviews',
      value: scheduledApps,
      subValue: 'Active screening',
      badge: 'Calendar active',
      badgeColor: 'bg-[#f1f5f3] text-[#355444] border-[#dce4df]',
      icon: Clock,
      tab: 'Applications'
    },
    {
      id: 'placed',
      title: 'Selected / Hired',
      value: selectedApps,
      subValue: `${rejectedApps} closed`,
      badge: `${hireRate}% conversion`,
      badgeColor: 'bg-[#eaf3ee] text-[#156b43] border-[#cfe4d8]',
      icon: CheckCircle2,
      tab: 'Applications'
    }
  ];

  return (
    <div className="w-full">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          const isFeatured = Boolean(kpi.featured);

          return (
            <div
              key={kpi.id}
              onClick={() => onSelectTab && onSelectTab(kpi.tab)}
              className={`group relative cursor-pointer select-none rounded-[20px] p-4 sm:p-5 flex flex-col justify-between min-h-[156px] transition-all duration-200 hover:-translate-y-0.5 ${
                isFeatured
                  ? 'admin-fernly-featured'
                  : 'bg-white border border-[#e6eae7] shadow-[0_1px_3px_rgba(16,24,40,0.04)] hover:shadow-[0_10px_24px_-8px_rgba(20,69,47,0.12)] hover:border-[#cdd8d1]'
              }`}
            >
              {/* Subtle decorative curve on featured card */}
              {isFeatured && (
                <div
                  className="pointer-events-none absolute -right-8 -bottom-8 w-32 h-32 rounded-full border border-white/10"
                  aria-hidden="true"
                />
              )}

              {/* Card Top: Title & Circular Arrow Button */}
              <div className="relative z-10 flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                      isFeatured
                        ? 'bg-white/15 text-white border border-white/20'
                        : 'bg-[#f2f6f3] text-[#14452f] border border-[#e3ebe6]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <h4
                    className={`text-xs font-semibold tracking-tight truncate ${
                      isFeatured ? 'text-white/90' : 'text-[#39453f]'
                    }`}
                  >
                    {kpi.title}
                  </h4>
                </div>

                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 ${
                    isFeatured
                      ? 'bg-white text-[#14452f] shadow-xs group-hover:scale-105'
                      : 'bg-white border border-[#dce2de] text-[#111815] group-hover:bg-[#14452f] group-hover:text-white group-hover:border-[#14452f]'
                  }`}
                >
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>

              {/* Card Middle: Big Value */}
              <div className="relative z-10 my-2.5">
                <span
                  className={`text-3xl sm:text-[34px] font-bold tracking-tight leading-none ${
                    isFeatured ? 'text-white' : 'text-[#111815]'
                  }`}
                >
                  {kpi.value}
                </span>
              </div>

              {/* Card Bottom: Trend Pill & Subtext */}
              <div className="relative z-10 flex flex-col gap-1.5">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border truncate max-w-full ${
                      isFeatured
                        ? 'bg-white/15 text-emerald-100 border-white/20'
                        : kpi.badgeColor
                    }`}
                  >
                    {kpi.badge}
                  </span>
                </div>
                <p
                  className={`text-[11px] font-medium truncate ${
                    isFeatured ? 'text-white/75' : 'text-[#64706a]'
                  }`}
                >
                  {kpi.subValue}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DashboardKpiMetrics;
