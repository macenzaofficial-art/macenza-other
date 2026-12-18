import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  Cell
} from 'recharts';
import {
  Briefcase,
  Users,
  Target,
  ArrowRight,
  Sparkles,
  BarChart2,
  TrendingUp,
  AlertCircle,
  Building2,
  PieChart as PieIcon
} from 'lucide-react';

// Custom Tooltip for Job Analysis Bar Chart
const CustomJobTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-[#111815] text-white p-3.5 rounded-2xl shadow-xl border border-white/10 text-xs min-w-[200px]">
        <p className="font-bold text-white text-sm mb-1">{data.jobTitle || label}</p>
        <p className="text-[11px] text-white/60 mb-2">Dept: {data.department || 'General'}</p>
        <div className="space-y-1 border-t border-white/15 pt-2">
          <div className="flex justify-between items-center">
            <span className="text-white/75 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#489b73]"></span> Total Applicants:
            </span>
            <span className="font-bold text-white text-sm">{data.applicants}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-white/75 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#86c3a5]"></span> Open Vacancies:
            </span>
            <span className="font-bold text-[#86c3a5]">{data.openings}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-white/75 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400"></span> Competition Ratio:
            </span>
            <span className="font-bold text-amber-300">{data.ratio}:1</span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

const JobVsCandidateAnalysis = ({ jobs = [], applications = [], onSelectJob, onNavigateTab }) => {
  const [activeView, setActiveView] = useState('byJob'); // 'byJob', 'openingsVsApps', 'byDept'

  // Pre-calculate per-job candidate metrics
  const jobStats = useMemo(() => {
    return jobs.map(job => {
      const jobId = job._id || job.id;
      // Filter applications that belong to this job
      const jobApps = applications.filter(app => {
        if (!app.jobId) return false;
        if (typeof app.jobId === 'object') {
          return (app.jobId._id || app.jobId.id) === jobId;
        }
        return app.jobId === jobId;
      });

      const openings = parseInt(job.openings, 10) || 1;
      const count = jobApps.length;
      const shortlisted = jobApps.filter(a => a.status === 'Shortlisted').length;
      const ratio = openings > 0 ? (count / openings).toFixed(1) : 0;

      return {
        id: jobId,
        jobTitle: job.title || 'Untitled Role',
        shortTitle: (job.title || 'Role').length > 18 ? `${(job.title || 'Role').slice(0, 16)}…` : job.title,
        department: job.department || 'General',
        openings,
        applicants: count,
        shortlisted,
        ratio: parseFloat(ratio),
        status: job.status || 'Active'
      };
    }).sort((a, b) => b.applicants - a.applicants);
  }, [jobs, applications]);

  // Aggregate by Department
  const deptStats = useMemo(() => {
    const map = new Map();
    jobStats.forEach(job => {
      const dept = job.department || 'General';
      if (!map.has(dept)) {
        map.set(dept, { department: dept, applicants: 0, openings: 0, jobsCount: 0 });
      }
      const entry = map.get(dept);
      entry.applicants += job.applicants;
      entry.openings += job.openings;
      entry.jobsCount += 1;
    });
    return Array.from(map.values()).sort((a, b) => b.applicants - a.applicants);
  }, [jobStats]);

  // Executive Insights Summaries
  const insights = useMemo(() => {
    if (!jobStats.length) {
      return {
        topRole: 'N/A',
        mostCompetitive: 'N/A',
        avgApplicants: 0,
        underappliedCount: 0
      };
    }

    const topRole = jobStats[0];
    const mostCompetitive = [...jobStats].sort((a, b) => b.ratio - a.ratio)[0];
    const avgApplicants = (applications.length / (jobs.length || 1)).toFixed(1);
    const underappliedCount = jobStats.filter(j => j.applicants < 3).length;

    return {
      topRole: topRole ? `${topRole.jobTitle} (${topRole.applicants})` : 'None',
      mostCompetitive: mostCompetitive ? `${mostCompetitive.jobTitle} (${mostCompetitive.ratio}x)` : 'None',
      avgApplicants,
      underappliedCount
    };
  }, [jobStats]);

  return (
    <div className="relative bg-white rounded-[22px] border border-[#e6eae7] shadow-[0_1px_3px_rgba(16,24,40,0.04)] transition-all p-5 sm:p-7">
      {/* Card Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-2 border-b border-[#eef1ef]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#eaf3ee] border border-[#d6e7dd] flex items-center justify-center text-[#14452f] font-bold shrink-0">
            <BarChart2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-[#111815] tracking-tight">
              Job Posts vs. Applied Candidates Analysis
            </h3>
            <p className="text-xs text-[#64706a] font-medium mt-0.5">
              Compare candidate inflow, opening demands, and departmental talent density
            </p>
          </div>
        </div>

        {/* View Switcher */}
        <div className="flex flex-wrap items-center gap-1 self-start sm:self-auto bg-[#f4f6f4] p-1 rounded-full border border-[#e6eae7] text-xs font-semibold">
          <button
            onClick={() => setActiveView('byJob')}
            className={`px-3.5 py-1.5 rounded-full transition-all cursor-pointer ${activeView === 'byJob'
              ? 'bg-[#14452f] text-white shadow-xs font-bold'
              : 'text-[#64706a] hover:text-[#111815] hover:bg-white'
              }`}
          >
            Applications by Role
          </button>
          <button
            onClick={() => setActiveView('openingsVsApps')}
            className={`px-3.5 py-1.5 rounded-full transition-all cursor-pointer ${activeView === 'openingsVsApps'
              ? 'bg-[#14452f] text-white shadow-xs font-bold'
              : 'text-[#64706a] hover:text-[#111815] hover:bg-white'
              }`}
          >
            Demand vs Applicants
          </button>
          <button
            onClick={() => setActiveView('byDept')}
            className={`px-3.5 py-1.5 rounded-full transition-all cursor-pointer ${activeView === 'byDept'
              ? 'bg-[#14452f] text-white shadow-xs font-bold'
              : 'text-[#64706a] hover:text-[#111815] hover:bg-white'
              }`}
          >
            Department Split
          </button>
        </div>
      </div>

      {/* Analytical KPI Ribbon */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 py-5 border-b border-[#eef1ef]">
        <div className="flex flex-col bg-[#f9faf9] rounded-2xl p-3.5 sm:p-4 border border-[#e6eae7]">
          <span className="text-[10px] font-bold text-[#64706a] uppercase tracking-wider">
            Most Popular Role
          </span>
          <span className="text-xs sm:text-sm font-bold text-[#111815] truncate mt-1" title={insights.topRole}>
            {insights.topRole}
          </span>
          <span className="text-[10px] text-[#156b43] font-semibold mt-0.5">Highest applicant volume</span>
        </div>

        <div className="flex flex-col bg-[#f9faf9] rounded-2xl p-3.5 sm:p-4 border border-[#e6eae7]">
          <span className="text-[10px] font-bold text-[#64706a] uppercase tracking-wider">
            Highest Competition
          </span>
          <span className="text-xs sm:text-sm font-bold text-[#111815] truncate mt-1" title={insights.mostCompetitive}>
            {insights.mostCompetitive}
          </span>
          <span className="text-[10px] text-[#14452f] font-semibold mt-0.5">Candidates per vacancy</span>
        </div>

        <div className="flex flex-col bg-[#f9faf9] rounded-2xl p-3.5 sm:p-4 border border-[#e6eae7]">
          <span className="text-[10px] font-bold text-[#64706a] uppercase tracking-wider">
            Avg Candidates / Job
          </span>
          <span className="text-xs sm:text-sm font-bold text-[#111815] mt-1">
            {insights.avgApplicants} applicants
          </span>
          <span className="text-[10px] text-[#156b43] font-semibold mt-0.5">Healthy recruitment pipeline</span>
        </div>

        <div className="flex flex-col bg-[#f9faf9] rounded-2xl p-3.5 sm:p-4 border border-[#e6eae7]">
          <span className="text-[10px] font-bold text-[#64706a] uppercase tracking-wider">
            Roles Needing Sourcing
          </span>
          <span className="text-xs sm:text-sm font-bold text-[#111815] mt-1">
            {insights.underappliedCount} roles
          </span>
          <span className="text-[10px] text-[#b4690e] font-semibold mt-0.5">&lt; 3 candidates applied</span>
        </div>
      </div>

      {/* Main Analysis Chart Area */}
      <div className="pt-5">
        <div className="bg-[#f9faf9] rounded-2xl p-4 sm:p-6 border border-[#e6eae7]">
          {activeView === 'byJob' && (
            <div className="w-full">
              <div className="flex items-center justify-between mb-5">
                <span className="text-xs font-bold text-[#111815] uppercase tracking-wider">
                  Candidate Applications Received per Job Post
                </span>
                <span className="text-xs text-[#64706a] font-medium">
                  Sorted by highest volume
                </span>
              </div>
              <div className="w-full h-80 sm:h-96">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={jobStats} margin={{ top: 15, right: 15, left: 5, bottom: 45 }}>
                    <defs>
                      <pattern id="fernlyHatch" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
                        <rect width="8" height="8" fill="#f2f5f3" />
                        <line x1="0" y1="0" x2="0" y2="8" stroke="#a6b6ad" strokeWidth="2.5" />
                      </pattern>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e6eae7" />
                    <XAxis
                      dataKey="shortTitle"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: '#64706a', fontSize: 11, fontWeight: 600 }}
                      angle={-18}
                      textAnchor="end"
                      interval={0}
                    />
                    <YAxis
                      allowDecimals={false}
                      tickLine={false}
                      axisLine={false}
                      width={35}
                      tick={{ fill: '#8a9690', fontSize: 11 }}
                    />
                    <Tooltip content={<CustomJobTooltip />} />
                    <Bar
                      dataKey="applicants"
                      radius={[12, 12, 12, 12]}
                      fill="#14452f"
                    >
                      {jobStats.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={
                            index === 0
                              ? '#14452f'
                              : index === 1
                                ? '#1f6e4a'
                                : index === 2
                                  ? '#6ab08d'
                                  : 'url(#fernlyHatch)'
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {activeView === 'openingsVsApps' && (
            <div className="w-full">
              <div className="flex items-center justify-between mb-5">
                <span className="text-xs font-bold text-[#111815] uppercase tracking-wider">
                  Job Openings (Demand) vs. Candidates Applied (Supply)
                </span>
                <div className="flex items-center gap-4 text-xs font-semibold">
                  <span className="flex items-center gap-1.5 text-[#14452f]">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#14452f]"></span> Applicants
                  </span>
                  <span className="flex items-center gap-1.5 text-[#489b73]">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#86c3a5]"></span> Openings
                  </span>
                </div>
              </div>
              <div className="w-full h-80 sm:h-96">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={jobStats} margin={{ top: 15, right: 15, left: 5, bottom: 45 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e6eae7" />
                    <XAxis
                      dataKey="shortTitle"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: '#64706a', fontSize: 11, fontWeight: 600 }}
                      angle={-18}
                      textAnchor="end"
                      interval={0}
                    />
                    <YAxis
                      allowDecimals={false}
                      tickLine={false}
                      axisLine={false}
                      width={35}
                      tick={{ fill: '#8a9690', fontSize: 11 }}
                    />
                    <Tooltip content={<CustomJobTooltip />} />
                    <Bar dataKey="applicants" name="Applicants" fill="#14452f" radius={[10, 10, 10, 10]} />
                    <Bar dataKey="openings" name="Openings" fill="#86c3a5" radius={[10, 10, 10, 10]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {activeView === 'byDept' && (
            <div className="w-full">
              <div className="flex items-center justify-between mb-5">
                <span className="text-xs font-bold text-[#111815] uppercase tracking-wider">
                  Departmental Talent Demand & Inflow
                </span>
                <span className="text-xs text-[#64706a] font-medium">
                  Applicants grouped by department
                </span>
              </div>
              <div className="w-full h-80 sm:h-96">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={deptStats} margin={{ top: 15, right: 15, left: 5, bottom: 25 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e6eae7" />
                    <XAxis
                      dataKey="department"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: '#64706a', fontSize: 11, fontWeight: 600 }}
                    />
                    <YAxis
                      allowDecimals={false}
                      tickLine={false}
                      axisLine={false}
                      width={35}
                      tick={{ fill: '#8a9690', fontSize: 11 }}
                    />
                    <Tooltip
                      formatter={(value, name) => [value, name === 'applicants' ? 'Applicants' : 'Openings']}
                      contentStyle={{ backgroundColor: '#111815', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: '12px' }}
                    />
                    <Bar dataKey="applicants" name="Applicants" fill="#14452f" radius={[10, 10, 10, 10]} />
                    <Bar dataKey="openings" name="Openings" fill="#6ab08d" radius={[10, 10, 10, 10]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Sleek Role Summary Table */}
      <div className="mt-7 pt-6 border-t border-[#eef1ef]">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#39453f]">
            Pipeline Health by Job Post
          </h4>
          <button
            onClick={() => onNavigateTab && onNavigateTab('Jobs')}
            className="text-xs font-bold text-[#14452f] hover:text-[#1f6e4a] flex items-center gap-1 cursor-pointer transition-colors"
          >
            Manage All Jobs <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto rounded-2xl bg-white border border-[#e6eae7]">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#eef1ef] bg-[#f9faf9] text-[#64706a] font-bold uppercase text-[10px]">
                <th className="py-3 px-4">Job Title</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Openings</th>
                <th className="py-3 px-4">Applied</th>
                <th className="py-3 px-4">Shortlisted</th>
                <th className="py-3 px-4">Competition</th>
                <th className="py-3 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef1ef]">
              {jobStats.slice(0, 5).map((job) => (
                <tr
                  key={job.id}
                  className="hover:bg-[#f6f8f7] transition-colors group cursor-pointer"
                  onClick={() => onNavigateTab && onNavigateTab('Jobs')}
                >
                  <td className="py-3.5 px-4 font-semibold text-[#111815] flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#1f6e4a] shrink-0"></span>
                    <span className="truncate group-hover:text-[#14452f] transition-colors">
                      {job.jobTitle}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-[#64706a] font-medium">{job.department}</td>
                  <td className="py-3.5 px-4 text-[#39453f] font-semibold">{job.openings}</td>
                  <td className="py-3.5 px-4">
                    <span className="font-bold text-[#14452f] bg-[#eaf3ee] px-2.5 py-0.5 rounded-full border border-[#cfe4d8]">
                      {job.applicants}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="font-semibold text-[#156b43]">
                      {job.shortlisted}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-16 bg-[#e6eae7] h-1.5 rounded-full overflow-hidden">
                        <div
                          className="bg-[#14452f] h-full rounded-full"
                          style={{ width: `${Math.min(100, job.ratio * 15)}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-bold text-[#39453f]">{job.ratio}:1</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${job.status === 'Active'
                        ? 'bg-[#eaf3ee] text-[#156b43] border border-[#cfe4d8]'
                        : 'bg-[#fef6e6] text-[#b4690e] border border-[#f8e2b8]'
                        }`}
                    >
                      {job.status}
                    </span>
                  </td>
                </tr>
              ))}
              {jobStats.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-4 text-center text-[#8a9690] italic">
                    No active jobs available for analysis.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default JobVsCandidateAnalysis;
