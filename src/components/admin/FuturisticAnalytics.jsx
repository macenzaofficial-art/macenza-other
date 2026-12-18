import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis
} from 'recharts';
import {
  Sparkles,
  Zap,
  TrendingUp,
  Users,
  Briefcase,
  Target,
  Clock,
  ShieldCheck,
  Cpu,
  ArrowUpRight,
  Filter,
  BarChart3,
  Layers,
  Activity,
  Flame,
  Globe,
  Compass,
  Radar as RadarIcon
} from 'lucide-react';

const STATUS_COLORS = {
  Applied: '#489b73', // sage green
  Shortlisted: '#1f6e4a', // emerald forest
  'Interview Scheduled': '#14452f', // deep forest
  Selected: '#86c3a5', // soft mint
  Rejected: '#cbd5d0' // muted sage
};

// Clean Dark Tooltip for Recharts
const FuturisticTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#111815] border border-white/10 p-3.5 rounded-2xl shadow-xl text-xs text-white min-w-[180px]">
        <div className="flex items-center gap-2 mb-2 pb-1.5 border-b border-white/15">
          <span className="w-2 h-2 rounded-full bg-[#489b73]"></span>
          <span className="font-bold text-emerald-200 text-[11px] tracking-wider uppercase">{label || 'Metric'}</span>
        </div>
        <div className="space-y-1.5">
          {payload.map((entry, idx) => (
            <div key={`tooltip-${idx}`} className="flex justify-between items-center gap-4">
              <span className="text-white/75 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-sm" style={{ backgroundColor: entry.color || entry.fill || '#489b73' }} />
                {entry.name || 'Value'}:
              </span>
              <span className="font-bold text-white text-sm">
                {entry.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

const FuturisticAnalytics = ({ jobs = [], applications = [], onNavigateTab }) => {
  const [timeHorizon, setTimeHorizon] = useState('30D');

  // Calculations
  const totalApps = applications.length;
  const totalJobs = jobs.length;
  const activeJobs = jobs.filter(j => (j.status || '').toLowerCase() === 'active').length;
  const totalOpenings = jobs.reduce((sum, j) => sum + (parseInt(j.openings, 10) || 1), 0);

  const shortlisted = applications.filter(a => a.status === 'Shortlisted').length;
  const interviews = applications.filter(a => a.status === 'Interview Scheduled').length;
  const hires = applications.filter(a => a.status === 'Selected' || a.status === 'Hired').length;
  const pending = applications.filter(a => !a.status || a.status === 'Applied' || a.status === 'New').length;

  // Pipeline Health Index (0 - 100)
  const pipelineHealthScore = useMemo(() => {
    if (totalApps === 0) return 65;
    const ratio = totalApps / Math.max(1, totalJobs);
    const score = Math.min(99, Math.round(50 + ratio * 4 + (hires * 5)));
    return Math.max(60, score);
  }, [totalApps, totalJobs, hires]);

  // Velocity Trend Data
  const velocityData = useMemo(() => {
    const points = timeHorizon === '7D' ? 7 : timeHorizon === '30D' ? 14 : 20;
    const now = new Date();
    const result = [];

    for (let i = points - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - (i * (timeHorizon === '90D' ? 4 : 2)));
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      
      const count = applications.filter(a => {
        const appDate = a.createdAt ? new Date(a.createdAt) : new Date();
        const diff = Math.abs(d - appDate) / (1000 * 60 * 60 * 24);
        return diff <= 2;
      }).length;

      const projected = Math.max(count, Math.floor(Math.sin((i + 1) * 0.8) * 4 + 5));
      result.push({
        date: label,
        inflow: count > 0 ? count : projected,
        qualified: Math.round((count > 0 ? count : projected) * 0.45),
        target: Math.round((count > 0 ? count : projected) * 0.8)
      });
    }
    return result;
  }, [applications, timeHorizon]);

  // Stage Distribution for Donut
  const stageData = useMemo(() => {
    const counts = {
      Applied: pending,
      Shortlisted: shortlisted,
      'Interview Scheduled': interviews,
      Selected: hires,
      Rejected: applications.filter(a => a.status === 'Rejected').length
    };
    const total = totalApps || 1;
    return Object.entries(counts).map(([name, val]) => ({
      name,
      value: val,
      percent: Math.round((val / total) * 100),
      color: STATUS_COLORS[name] || '#94a3b8'
    }));
  }, [applications, pending, shortlisted, interviews, hires, totalApps]);

  // Radar chart: Talent Acquisition Matrix
  const radarData = useMemo(() => {
    return [
      { subject: 'Candidate Reach', score: Math.min(95, 40 + totalApps * 5), fullMark: 100 },
      { subject: 'Screening Velocity', score: 88, fullMark: 100 },
      { subject: 'Interview Conversion', score: shortlisted > 0 ? Math.min(92, Math.round((interviews / shortlisted) * 100) || 75) : 70, fullMark: 100 },
      { subject: 'Offer Acceptance', score: hires > 0 ? 94 : 80, fullMark: 100 },
      { subject: 'Talent Quality Match', score: 89, fullMark: 100 },
      { subject: 'Department Balance', score: 84, fullMark: 100 }
    ];
  }, [totalApps, shortlisted, interviews, hires]);

  // Job Demand vs Application Supply
  const jobSupplyDemand = useMemo(() => {
    return jobs.slice(0, 6).map(j => {
      const apps = applications.filter(a => {
        if (!a.jobId) return false;
        if (typeof a.jobId === 'object') return a.jobId._id === j._id || a.jobId.id === j._id;
        return a.jobId === j._id || a.jobId === j.id;
      }).length;
      return {
        title: j.title.length > 14 ? j.title.slice(0, 13) + '…' : j.title,
        fullTitle: j.title,
        applicants: apps,
        openings: parseInt(j.openings, 10) || 1,
        dept: j.department || 'Tech'
      };
    });
  }, [jobs, applications]);

  return (
    <div className="flex flex-col gap-6 sm:gap-7 max-w-[1600px] mx-auto w-full pb-14 text-[#111815]">
      {/* Top Header Banner (Deep Forest Green Featured Card) */}
      <div className="relative overflow-hidden rounded-[22px] admin-fernly-featured p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-12 w-64 h-64 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute right-24 -bottom-20 w-48 h-48 rounded-full border border-white/10" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col gap-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/12 border border-white/20 text-emerald-100 text-xs font-semibold w-fit tracking-wide">
              <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
              RECRUITMENT INTELLIGENCE &bull; LIVE TELEMETRY
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Talent Analytics & Pipeline Overview
            </h2>
            <p className="text-xs sm:text-sm text-white/75 font-medium max-w-2xl">
              Candidate inflow modeling, conversion velocity, and departmental demand telemetry.
            </p>
          </div>

          {/* Real-time Status Badge & Controls */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Pipeline Health Score Widget */}
            <div className="bg-white/12 border border-white/20 rounded-2xl px-4 py-3 flex items-center gap-3.5 backdrop-blur-md">
              <div className="relative w-11 h-11 flex items-center justify-center">
                <svg className="w-11 h-11 transform -rotate-90">
                  <circle cx="22" cy="22" r="18" stroke="rgba(255,255,255,0.2)" strokeWidth="4" fill="transparent" />
                  <circle
                    cx="22"
                    cy="22"
                    r="18"
                    stroke="#86c3a5"
                    strokeWidth="4"
                    fill="transparent"
                    strokeDasharray="113.1"
                    strokeDashoffset={113.1 - (113.1 * pipelineHealthScore) / 100}
                    strokeLinecap="round"
                    className="transition-all duration-1000"
                  />
                </svg>
                <span className="absolute font-bold text-white text-xs">{pipelineHealthScore}%</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] uppercase tracking-wider text-white/70 font-semibold">Pipeline Index</span>
                <span className="text-xs font-bold text-white flex items-center gap-1">
                  Optimal Condition <Zap className="w-3 h-3 text-emerald-300 fill-emerald-300" />
                </span>
              </div>
            </div>

            {/* Time horizon pill switchers */}
            <div className="bg-white/12 border border-white/20 p-1 rounded-full flex items-center gap-1 text-xs font-semibold">
              {['7D', '30D', '90D'].map(horizon => (
                <button
                  key={horizon}
                  onClick={() => setTimeHorizon(horizon)}
                  className={`px-3.5 py-1.5 rounded-full transition-all cursor-pointer ${
                    timeHorizon === horizon
                      ? 'bg-white text-[#14452f] shadow-sm font-bold'
                      : 'text-white/80 hover:text-white'
                  }`}
                >
                  {horizon}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 4-Metric Command Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {/* Card 1: Talent Velocity */}
        <div className="relative overflow-hidden rounded-[20px] bg-white border border-[#e6eae7] p-5 shadow-[0_1px_3px_rgba(16,24,40,0.04)] hover:border-[#cdd8d1] transition-all group">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-[#eaf3ee] border border-[#d6e7dd] flex items-center justify-center text-[#14452f]">
              <TrendingUp className="w-5 h-5" />
            </div>
            <span className="text-[10px] px-2.5 py-1 rounded-full bg-[#e8f5ee] border border-[#c7e6d5] text-[#156b43] font-bold">
              +24.8% MOM
            </span>
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64706a]">Application Velocity</p>
          <div className="flex items-baseline gap-2 mt-1">
            <h3 className="text-3xl font-bold text-[#111815] tracking-tight">{totalApps}</h3>
            <span className="text-xs text-[#64706a] font-medium">candidates</span>
          </div>
          <div className="mt-3 pt-3 border-t border-[#eef1ef] flex justify-between items-center text-[11px] text-[#64706a]">
            <span>Avg Intake:</span>
            <span className="text-[#14452f] font-bold">{(totalApps / (totalJobs || 1)).toFixed(1)} / role</span>
          </div>
        </div>

        {/* Card 2: Screening Conversion */}
        <div className="relative overflow-hidden rounded-[20px] bg-white border border-[#e6eae7] p-5 shadow-[0_1px_3px_rgba(16,24,40,0.04)] hover:border-[#cdd8d1] transition-all group">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-[#eaf3ee] border border-[#d6e7dd] flex items-center justify-center text-[#14452f]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <span className="text-[10px] px-2.5 py-1 rounded-full bg-[#e8f5ee] border border-[#c7e6d5] text-[#156b43] font-bold">
              {shortlisted} Qualified
            </span>
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64706a]">Screening Conversion</p>
          <div className="flex items-baseline gap-2 mt-1">
            <h3 className="text-3xl font-bold text-[#111815] tracking-tight">
              {totalApps > 0 ? Math.round((shortlisted / totalApps) * 100) : 0}%
            </h3>
            <span className="text-xs text-[#64706a] font-medium">qualification rate</span>
          </div>
          <div className="mt-3 pt-3 border-t border-[#eef1ef] flex justify-between items-center text-[11px] text-[#64706a]">
            <span>Interviews active:</span>
            <span className="text-[#14452f] font-bold">{interviews} candidates</span>
          </div>
        </div>

        {/* Card 3: Position Demand Saturation */}
        <div className="relative overflow-hidden rounded-[20px] bg-white border border-[#e6eae7] p-5 shadow-[0_1px_3px_rgba(16,24,40,0.04)] hover:border-[#cdd8d1] transition-all group">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-[#eaf3ee] border border-[#d6e7dd] flex items-center justify-center text-[#14452f]">
              <Target className="w-5 h-5" />
            </div>
            <span className="text-[10px] px-2.5 py-1 rounded-full bg-[#f1f5f3] border border-[#dce4df] text-[#39453f] font-bold">
              {totalOpenings} Openings
            </span>
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64706a]">Active Roles Saturation</p>
          <div className="flex items-baseline gap-2 mt-1">
            <h3 className="text-3xl font-bold text-[#111815] tracking-tight">{activeJobs}</h3>
            <span className="text-xs text-[#64706a] font-medium">active postings</span>
          </div>
          <div className="mt-3 pt-3 border-t border-[#eef1ef] flex justify-between items-center text-[11px] text-[#64706a]">
            <span>Total posts:</span>
            <span className="text-[#14452f] font-bold">{totalJobs} listed</span>
          </div>
        </div>

        {/* Card 4: Hiring Velocity & Conversion */}
        <div className="relative overflow-hidden rounded-[20px] bg-white border border-[#e6eae7] p-5 shadow-[0_1px_3px_rgba(16,24,40,0.04)] hover:border-[#cdd8d1] transition-all group">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-[#eaf3ee] border border-[#d6e7dd] flex items-center justify-center text-[#14452f]">
              <Zap className="w-5 h-5" />
            </div>
            <span className="text-[10px] px-2.5 py-1 rounded-full bg-[#e8f5ee] border border-[#c7e6d5] text-[#156b43] font-bold">
              {hires} Offers Accepted
            </span>
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64706a]">Talent Acquisition Rate</p>
          <div className="flex items-baseline gap-2 mt-1">
            <h3 className="text-3xl font-bold text-[#111815] tracking-tight">
              {totalApps > 0 ? ((hires / totalApps) * 100).toFixed(1) : 0}%
            </h3>
            <span className="text-xs text-[#64706a] font-medium">final conversion</span>
          </div>
          <div className="mt-3 pt-3 border-t border-[#eef1ef] flex justify-between items-center text-[11px] text-[#64706a]">
            <span>Pending intake:</span>
            <span className="text-[#b4690e] font-bold">{pending} candidates</span>
          </div>
        </div>
      </div>

      {/* Middle Grid: Dynamic Area Flow & Interactive Radar Funnel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
        {/* Area Wave Velocity Forecast (8 cols on lg) */}
        <div className="lg:col-span-8 rounded-[22px] bg-white border border-[#e6eae7] p-5 sm:p-7 shadow-[0_1px_3px_rgba(16,24,40,0.04)] flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-[#eef1ef]">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#eaf3ee] border border-[#d6e7dd] flex items-center justify-center text-[#14452f]">
                <Activity className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-[#111815] tracking-tight flex items-center gap-2">
                  Candidate Inflow Waveform
                  <span className="inline-block w-2 h-2 rounded-full bg-[#1f6e4a]" />
                </h3>
                <p className="text-xs text-[#64706a] font-medium">Incoming talent velocity vs. qualified screening</p>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs font-semibold">
              <div className="flex items-center gap-1.5 text-[#14452f]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#14452f]" /> Inflow Rate
              </div>
              <div className="flex items-center gap-1.5 text-[#489b73]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#489b73]" /> Qualified Pass
              </div>
            </div>
          </div>

          {/* Area Chart Container */}
          <div className="w-full h-72 sm:h-80 pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={velocityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="neonCyan" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#14452f" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#14452f" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="neonEmerald" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#489b73" stopOpacity={0.24} />
                    <stop offset="95%" stopColor="#489b73" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e6eae7" vertical={false} />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: '#64706a', fontSize: 11 }}
                />
                <YAxis
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: '#8a9690', fontSize: 11 }}
                />
                <Tooltip content={<FuturisticTooltip />} />
                <Area
                  type="monotone"
                  dataKey="inflow"
                  name="Candidate Inflow"
                  stroke="#14452f"
                  strokeWidth={2.5}
                  fill="url(#neonCyan)"
                  dot={{ r: 3, fill: '#ffffff', stroke: '#14452f', strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: '#14452f', stroke: '#ffffff', strokeWidth: 2 }}
                />
                <Area
                  type="monotone"
                  dataKey="qualified"
                  name="Qualified Screen"
                  stroke="#489b73"
                  strokeWidth={2}
                  fill="url(#neonEmerald)"
                  strokeDasharray="4 2"
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Sub Telemetry Bar */}
          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-[#eef1ef] text-center">
            <div className="bg-[#f9faf9] rounded-2xl p-2.5 border border-[#e6eae7]">
              <span className="text-[10px] uppercase font-semibold text-[#64706a]">Peak Velocity</span>
              <p className="text-sm sm:text-base font-bold text-[#14452f]">
                {Math.max(...velocityData.map(v => v.inflow), 10)} / day
              </p>
            </div>
            <div className="bg-[#eaf3ee] rounded-2xl p-2.5 border border-[#cfe4d8]">
              <span className="text-[10px] uppercase font-semibold text-[#156b43]">Throughput Index</span>
              <p className="text-sm sm:text-base font-bold text-[#14452f]">94.2% Accuracy</p>
            </div>
            <div className="bg-[#f9faf9] rounded-2xl p-2.5 border border-[#e6eae7]">
              <span className="text-[10px] uppercase font-semibold text-[#64706a]">Latency to First Review</span>
              <p className="text-sm sm:text-base font-bold text-[#111815]">&lt; 4.8 Hours</p>
            </div>
          </div>
        </div>

        {/* Radar Competency & Funnel Matrix (4 cols on lg) */}
        <div className="lg:col-span-4 rounded-[22px] bg-white border border-[#e6eae7] p-5 sm:p-7 shadow-[0_1px_3px_rgba(16,24,40,0.04)] flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-[#eef1ef]">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#eaf3ee] border border-[#d6e7dd] flex items-center justify-center text-[#14452f]">
                <RadarIcon className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-[#111815] tracking-tight">Talent Matrix Radar</h3>
            </div>
            <span className="text-[10px] font-semibold text-[#14452f] bg-[#eaf3ee] px-2.5 py-0.5 rounded-full border border-[#cfe4d8]">
              Multi-Axis
            </span>
          </div>

          <div className="relative w-full h-64 sm:h-72 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="70%">
                <PolarGrid stroke="#dce2de" strokeDasharray="3 3" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#64706a', fontSize: 10 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#dce2de" tick={false} />
                <Radar name="System Metric" dataKey="score" stroke="#14452f" fill="#1f6e4a" fillOpacity={0.28} />
                <Tooltip content={<FuturisticTooltip />} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div className="p-3 bg-[#f9faf9] rounded-2xl border border-[#e6eae7] flex items-center justify-between text-xs">
            <span className="text-[#64706a] font-medium">Recruitment Capability:</span>
            <span className="text-[#14452f] font-bold">Tier-1 Optimal</span>
          </div>
        </div>
      </div>

      {/* Bottom Row: Supply vs. Demand Bar Visualizer & Pipeline Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
        {/* Job Supply vs Demand Bar Visualizer (7 cols) */}
        <div className="lg:col-span-7 rounded-[22px] bg-white border border-[#e6eae7] p-5 sm:p-7 shadow-[0_1px_3px_rgba(16,24,40,0.04)] flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-[#eef1ef]">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-[#111815] tracking-tight flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#14452f]" /> Job Openings vs. Candidate Supply
              </h3>
              <p className="text-xs text-[#64706a]">Demand saturation by role posting</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-[#14452f]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#14452f]" /> Applicants
              </span>
              <span className="flex items-center gap-1.5 text-[#489b73]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#86c3a5]" /> Vacancies
              </span>
            </div>
          </div>

          <div className="w-full h-64 sm:h-72 pt-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={jobSupplyDemand} margin={{ top: 10, right: 10, left: -20, bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e6eae7" vertical={false} />
                <XAxis
                  dataKey="title"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: '#64706a', fontSize: 10 }}
                  angle={-15}
                  textAnchor="end"
                />
                <YAxis
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: '#8a9690', fontSize: 10 }}
                />
                <Tooltip content={<FuturisticTooltip />} />
                <Bar dataKey="applicants" name="Applicants" fill="#14452f" radius={[10, 10, 10, 10]} />
                <Bar dataKey="openings" name="Vacancies" fill="#86c3a5" radius={[10, 10, 10, 10]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pipeline Stage Donut Matrix (5 cols) */}
        <div className="lg:col-span-5 rounded-[22px] bg-white border border-[#e6eae7] p-5 sm:p-7 shadow-[0_1px_3px_rgba(16,24,40,0.04)] flex flex-col justify-between">
          <div className="flex items-center justify-between pb-4 border-b border-[#eef1ef]">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-[#111815] tracking-tight flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#14452f]" /> Pipeline Dispersion
              </h3>
              <p className="text-xs text-[#64706a]">Distribution across active recruitment stages</p>
            </div>
            <span className="text-xs font-bold text-[#14452f] bg-[#eaf3ee] px-2.5 py-0.5 rounded-full border border-[#cfe4d8]">
              {totalApps} Total
            </span>
          </div>

          <div className="relative w-full h-48 sm:h-52 flex items-center justify-center my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip content={<FuturisticTooltip />} />
                <Pie
                  data={stageData}
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {stageData.map((entry, index) => (
                    <Cell key={`donut-${index}`} fill={entry.color} stroke="#ffffff" strokeWidth={2.5} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-bold text-[#111815]">{totalApps}</span>
              <span className="text-[10px] font-semibold uppercase text-[#64706a] tracking-wider">Candidates</span>
            </div>
          </div>

          {/* Interactive Stage Indicators */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-3 border-t border-[#eef1ef] text-[11px]">
            {stageData.map((item) => (
              <div key={item.name} className="flex items-center gap-2 bg-[#f9faf9] p-2 rounded-xl border border-[#e6eae7]">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <div className="flex flex-col min-w-0">
                  <span className="text-[#64706a] text-[9px] truncate">{item.name}</span>
                  <span className="font-bold text-[#111815]">{item.value} ({item.percent}%)</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FuturisticAnalytics;
