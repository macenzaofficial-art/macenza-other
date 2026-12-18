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
  Legend
} from 'recharts';
import {
  TrendingUp,
  Users,
  Calendar,
  Filter,
  CheckCircle,
  Clock,
  XCircle,
  UserCheck,
  Layers
} from 'lucide-react';

const STATUS_COLORS = {
  Applied: '#489b73', // sage green
  Shortlisted: '#1f6e4a', // emerald forest
  'Interview Scheduled': '#14452f', // deep forest green
  Selected: '#86c3a5', // soft mint
  Rejected: '#cbd5d0' // muted slate-sage
};

// Custom Tooltip for Recharts Area Chart
const CustomAreaTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#111815] text-white px-3.5 py-2.5 rounded-2xl shadow-xl border border-white/10 text-xs">
        <p className="font-semibold text-white/70 mb-1">{label}</p>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#489b73]"></span>
          <span className="text-white/85 font-medium">Applied Candidates:</span>
          <span className="font-bold text-white text-sm">{payload[0].value}</span>
        </div>
      </div>
    );
  }
  return null;
};

// Custom Tooltip for Donut Chart
const CustomPieTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    return (
      <div className="bg-[#111815] text-white px-3.5 py-2.5 rounded-2xl shadow-xl border border-white/10 text-xs">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: data.payload.fill }} />
          <span className="font-semibold">{data.name}:</span>
          <span className="font-bold text-white text-sm">{data.value}</span>
          <span className="text-white/60">({data.payload.percentage}%)</span>
        </div>
      </div>
    );
  }
  return null;
};

const AppliedCandidatesChart = ({ applications = [], onSelectCandidateTab }) => {
  const [timeRange, setTimeRange] = useState('30D'); // 7D, 30D, 90D, ALL
  const [activeStageFilter, setActiveStageFilter] = useState('All');

  // Compute status breakdown
  const statusCounts = useMemo(() => {
    const counts = {
      Applied: 0,
      Shortlisted: 0,
      'Interview Scheduled': 0,
      Selected: 0,
      Rejected: 0
    };

    applications.forEach(app => {
      const s = app.status || 'Applied';
      if (counts[s] !== undefined) {
        counts[s]++;
      } else if (s === 'Hired') {
        counts.Selected++;
      } else {
        counts.Applied++;
      }
    });

    const total = applications.length || 1;
    return Object.entries(counts).map(([name, value]) => ({
      name,
      value,
      percentage: ((value / total) * 100).toFixed(0),
      fill: STATUS_COLORS[name] || '#64748b'
    }));
  }, [applications]);

  // Compute time series data based on selected timeRange
  const trendData = useMemo(() => {
    const now = new Date();
    const days = timeRange === '7D' ? 7 : timeRange === '30D' ? 30 : timeRange === '90D' ? 90 : 60;

    // Create buckets for dates
    const dateMap = new Map();
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const key = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      dateMap.set(key, { date: key, candidates: 0, shortlisted: 0 });
    }

    // Populate counts from applications
    applications.forEach(app => {
      const appDate = app.createdAt ? new Date(app.createdAt) : new Date();
      const diffDays = Math.floor((now - appDate) / (1000 * 60 * 60 * 24));

      if (diffDays >= 0 && diffDays < days) {
        const key = appDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        if (dateMap.has(key)) {
          const entry = dateMap.get(key);
          entry.candidates += 1;
          if (app.status === 'Shortlisted' || app.status === 'Selected') {
            entry.shortlisted += 1;
          }
        }
      }
    });

    let result = Array.from(dateMap.values());

    // If result has very sparse data, provide a smooth representative baseline curve
    const totalCount = result.reduce((acc, curr) => acc + curr.candidates, 0);
    if (totalCount === 0 && applications.length > 0) {
      // Distribute applications across the last few points for visualization
      const step = Math.max(1, Math.floor(result.length / Math.min(applications.length, 10)));
      applications.forEach((app, idx) => {
        const targetIndex = Math.min(result.length - 1, (idx * step) % result.length);
        result[targetIndex].candidates += 1;
      });
    }

    // Sample points if too many (e.g. for 90D group into weekly)
    if (days > 30) {
      const weekly = [];
      for (let i = 0; i < result.length; i += 5) {
        const chunk = result.slice(i, i + 5);
        const sumCandidates = chunk.reduce((s, c) => s + c.candidates, 0);
        weekly.push({
          date: chunk[0].date,
          candidates: sumCandidates
        });
      }
      return weekly;
    }

    return result;
  }, [applications, timeRange]);

  const totalApplicationsCount = applications.length;
  const shortlistedCount = applications.filter(a => a.status === 'Shortlisted').length;
  const scheduledCount = applications.filter(a => a.status === 'Interview Scheduled').length;
  const hiredCount = applications.filter(a => a.status === 'Selected' || a.status === 'Hired').length;

  return (
    <div className="relative bg-white rounded-[22px] border border-[#e6eae7] shadow-[0_1px_3px_rgba(16,24,40,0.04)] transition-all p-5 sm:p-7">
      {/* Card Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-2 border-b border-[#eef1ef]">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#eaf3ee] border border-[#d6e7dd] flex items-center justify-center text-[#14452f] font-bold shrink-0">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-bold text-[#111815] tracking-tight">
                Applied Candidates Growth & Pipeline
              </h3>
              <p className="text-xs text-[#64706a] font-medium mt-0.5">
                Volume of incoming talent and candidate stage progression
              </p>
            </div>
          </div>
        </div>

        {/* Time range switcher */}
        <div className="flex items-center gap-1 self-start sm:self-auto bg-[#f4f6f4] p-1 rounded-full border border-[#e6eae7] text-xs font-semibold">
          {[
            { id: '7D', label: '7D' },
            { id: '30D', label: '30D' },
            { id: '90D', label: '90D' },
            { id: 'ALL', label: 'All' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setTimeRange(tab.id)}
              className={`px-3.5 py-1.5 rounded-full transition-all cursor-pointer ${timeRange === tab.id
                ? 'bg-[#14452f] text-white shadow-xs font-bold'
                : 'text-[#64706a] hover:text-[#111815] hover:bg-white'
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Charts Grid: Trend Line + Donut Funnel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 pt-5">
        {/* Left Side: Timeline Area Chart (7 cols on lg) */}
        <div className="lg:col-span-7 flex flex-col justify-between bg-[#f9faf9] rounded-2xl p-4 sm:p-6 border border-[#e6eae7]">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#1f6e4a]" />
              <span className="text-xs font-bold text-[#111815] uppercase tracking-wider">
                Application Intake Velocity
              </span>
            </div>
            <span className="text-xs text-[#64706a] font-medium">
              Total {totalApplicationsCount} submissions
            </span>
          </div>

          <div className="w-full h-64 sm:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 15, right: 15, left: 5, bottom: 5 }}>
                <defs>
                  <linearGradient id="appliedGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1f6e4a" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#14452f" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e6eae7" />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: '#64706a', fontSize: 11, fontWeight: 500 }}
                  interval="preserveStartEnd"
                />
                <YAxis
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  width={30}
                  tick={{ fill: '#64706a', fontSize: 11, fontWeight: 500 }}
                />
                <Tooltip content={<CustomAreaTooltip />} />
                <Area
                  type="monotone"
                  dataKey="candidates"
                  stroke="#14452f"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#appliedGradient)"
                  dot={{ r: 3.5, fill: '#ffffff', stroke: '#14452f', strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: '#14452f', stroke: '#ffffff', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Quick Stats Pill Row */}
          <div className="grid grid-cols-3 gap-3 sm:gap-4 pt-5 mt-5 border-t border-[#e6eae7] text-center">
            <div className="bg-white rounded-2xl p-3 sm:p-3.5 border border-[#e6eae7]">
              <span className="text-[10px] uppercase font-bold text-[#64706a]">Total Intake</span>
              <p className="text-lg font-bold text-[#111815] mt-0.5">{totalApplicationsCount}</p>
            </div>
            <div className="bg-[#eaf3ee] rounded-2xl p-3 sm:p-3.5 border border-[#cfe4d8]">
              <span className="text-[10px] uppercase font-bold text-[#156b43]">Shortlisted</span>
              <p className="text-lg font-bold text-[#14452f] mt-0.5">{shortlistedCount}</p>
            </div>
            <div className="bg-[#f2f5f3] rounded-2xl p-3 sm:p-3.5 border border-[#dce4df]">
              <span className="text-[10px] uppercase font-bold text-[#39453f]">Interviews</span>
              <p className="text-lg font-bold text-[#111815] mt-0.5">{scheduledCount}</p>
            </div>
          </div>
        </div>

        {/* Right Side: Donut / Stage Distribution (5 cols on lg) */}
        <div className="lg:col-span-5 flex flex-col justify-between bg-[#f9faf9] rounded-2xl p-4 sm:p-6 border border-[#e6eae7]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-[#111815] uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[#14452f]" /> Stage Breakdown
            </span>
            <span className="text-[11px] font-semibold text-[#64706a]">
              Pipeline Status
            </span>
          </div>

          {/* Donut Chart */}
          <div className="relative w-full h-48 sm:h-52 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip content={<CustomPieTooltip />} />
                <Pie
                  data={statusCounts}
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={82}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {statusCounts.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} stroke="#ffffff" strokeWidth={2.5} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>

            {/* Inner Center Label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-3xl font-bold text-[#111815] leading-none">
                {totalApplicationsCount}
              </span>
              <span className="text-[10px] font-semibold text-[#64706a] uppercase tracking-wider mt-1">
                Total
              </span>
            </div>
          </div>

          {/* Status Legend & Direct Action List */}
          <div className="flex flex-col gap-1.5 pt-3 border-t border-[#e6eae7]">
            {statusCounts.map((item) => (
              <div
                key={item.name}
                onClick={() => onSelectCandidateTab && onSelectCandidateTab('Applications')}
                className="flex items-center justify-between text-xs py-1.5 px-2.5 rounded-xl hover:bg-white transition-all cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.fill }} />
                  <span className="font-semibold text-[#39453f]">{item.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[#111815]">{item.value}</span>
                  <span className="text-[#8a9690] text-[10px] w-8 text-right">({item.percentage}%)</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppliedCandidatesChart;
