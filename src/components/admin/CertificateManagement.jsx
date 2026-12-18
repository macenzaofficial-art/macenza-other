import React, { useState, useEffect, useMemo } from 'react';
import {
  Award,
  Search,
  Plus,
  Download,
  ExternalLink,
  Trash2,
  Edit3,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Copy,
  Check,
  X,
  User,
  Calendar,
  FileText,
  RefreshCw,
  Upload,
  Filter
} from 'lucide-react';
import { supabase } from '../../supabaseClient';
import { toast } from 'react-toastify';

const SORT_OPTIONS = [
  { value: 'serial', label: 'Serial / Issue Order' },
  { value: 'certification_number', label: 'Certificate No.' },
  { value: 'name', label: 'Employee Name' },
  { value: 'registration_no', label: 'Registration No.' },
  { value: 'joining_date', label: 'Joining Date' }
];

const formatDisplayDate = (dateStr) => {
  if (!dateStr) return '-';
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
};

const getIssuedTimestamp = (cert) => {
  if (cert.created_at) {
    const t = new Date(cert.created_at).getTime();
    if (!Number.isNaN(t)) return t;
  }
  if (typeof cert.id === 'string' && cert.id.startsWith('cert_')) {
    const num = Number(cert.id.replace('cert_', ''));
    if (!Number.isNaN(num)) return num;
  }
  return 0;
};

const CertificateManagement = ({ employees = [], getProfilePicture }) => {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [sortBy, setSortBy] = useState('serial');
  const [sortOrder, setSortOrder] = useState('asc');
  const [selectedIds, setSelectedIds] = useState([]);
  const [copiedId, setCopiedId] = useState(null);

  // Issue / Add Certificate Modal state
  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);
  const [issueForm, setIssueForm] = useState({
    employee_id: '',
    certification_number: '',
    file: null
  });
  const [submittingIssue, setSubmittingIssue] = useState(false);

  // Edit Certificate Modal state
  const [editingCert, setEditingCert] = useState(null);
  const [editForm, setEditForm] = useState({
    employee_id: '',
    certification_number: '',
    name: ''
  });
  const [savingEdit, setSavingEdit] = useState(false);

  const fetchCertificates = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('certificates')
        .select('*');

      if (error) throw error;
      setCertificates(data || []);
    } catch (err) {
      console.error('Failed to fetch certificates:', err);
      toast.error('Failed to load certificates: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCertificates();
  }, []);

  // Merge certificate with freshest employee data from props
  const enrichedCertificates = useMemo(() => {
    const empMap = new Map(employees.map(emp => [emp.id, emp]));
    return certificates.map((cert, idx) => {
      const empFromProp = empMap.get(cert.employee_id);
      const empJoined = cert.employee || {};
      const employee = {
        ...empJoined,
        ...empFromProp
      };
      const issuedTs = getIssuedTimestamp(cert);
      return {
        ...cert,
        serialIndex: idx + 1,
        issuedTs,
        empName: employee.name || 'Unknown Employee',
        empRegNo: employee.registration_no || '',
        empRole: employee.role || '',
        empDept: employee.department || '',
        empJoiningDate: employee.start_date || '',
        empProfilePic: getProfilePicture
          ? getProfilePicture(employee.name, employee.profile_picture)
          : employee.profile_picture || ''
      };
    });
  }, [certificates, employees, getProfilePicture]);

  const departments = useMemo(() => {
    const set = new Set();
    enrichedCertificates.forEach(c => {
      if (c.empDept) set.add(c.empDept);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [enrichedCertificates]);

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = enrichedCertificates.filter(item => {
      if (departmentFilter !== 'all' && item.empDept !== departmentFilter) {
        return false;
      }
      if (!q) return true;
      return (
        (item.certification_number || '').toLowerCase().includes(q) ||
        (item.empName || '').toLowerCase().includes(q) ||
        (item.empRegNo || '').toLowerCase().includes(q) ||
        (item.name || '').toLowerCase().includes(q) ||
        (item.empRole || '').toLowerCase().includes(q) ||
        (item.empDept || '').toLowerCase().includes(q)
      );
    });

    const sorted = [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'serial') {
        cmp = a.issuedTs - b.issuedTs || a.serialIndex - b.serialIndex;
      } else if (sortBy === 'certification_number') {
        cmp = (a.certification_number || '').localeCompare(b.certification_number || '', undefined, {
          numeric: true,
          sensitivity: 'base'
        });
      } else if (sortBy === 'name') {
        cmp = (a.empName || '').localeCompare(b.empName || '', undefined, {
          sensitivity: 'base'
        });
      } else if (sortBy === 'registration_no') {
        cmp = (a.empRegNo || '').localeCompare(b.empRegNo || '', undefined, {
          numeric: true,
          sensitivity: 'base'
        });
      } else if (sortBy === 'joining_date') {
        const timeA = a.empJoiningDate ? new Date(a.empJoiningDate).getTime() : 0;
        const timeB = b.empJoiningDate ? new Date(b.empJoiningDate).getTime() : 0;
        cmp = timeA - timeB;
      }
      return sortOrder === 'asc' ? cmp : -cmp;
    });

    return sorted;
  }, [enrichedCertificates, searchQuery, departmentFilter, sortBy, sortOrder]);

  const stats = useMemo(() => {
    const uniqueEmployees = new Set(enrichedCertificates.map(c => c.employee_id).filter(Boolean));
    const latest = [...enrichedCertificates].sort((a, b) => b.issuedTs - a.issuedTs)[0] || null;
    return {
      total: enrichedCertificates.length,
      certifiedEmployees: uniqueEmployees.size,
      latest
    };
  }, [enrichedCertificates]);

  const handleColumnSort = (field) => {
    if (sortBy === field) {
      setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const renderSortIcon = (field) => {
    if (sortBy !== field) {
      return <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 inline ml-1" />;
    }
    return sortOrder === 'asc' ? (
      <ArrowUp className="w-3.5 h-3.5 text-[#14452f] inline ml-1" />
    ) : (
      <ArrowDown className="w-3.5 h-3.5 text-[#14452f] inline ml-1" />
    );
  };

  const resolveSignedUrl = async (url) => {
    if (!url) return '';
    if (url.includes('/employee-certs/')) {
      try {
        const parts = url.split('/employee-certs/');
        if (parts.length > 1) {
          const filePath = decodeURIComponent(parts[parts.length - 1].split('?')[0]);
          const { data, error } = await supabase.storage
            .from('employee-certs')
            .createSignedUrl(filePath, 120);
          if (!error && data?.signedUrl) {
            return data.signedUrl;
          }
        }
      } catch (err) {
        console.warn('Could not sign certificate URL:', err);
      }
    }
    return url;
  };

  const handleDownloadCertificate = async (cert) => {
    if (!cert.url) {
      toast.error('No file URL available for this certificate.');
      return;
    }
    const targetUrl = await resolveSignedUrl(cert.url);
    try {
      const response = await fetch(targetUrl);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `${cert.certification_number || 'certificate'}_${cert.empName.replace(/\s+/g, '_')}_${cert.name || 'file'}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const handleViewCertificate = async (cert) => {
    if (!cert.url) {
      toast.error('No file URL available for this certificate.');
      return;
    }
    const targetUrl = await resolveSignedUrl(cert.url);
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
  };

  const handleCopyCertNumber = (cert) => {
    if (!cert.certification_number) return;
    navigator.clipboard.writeText(cert.certification_number);
    setCopiedId(cert.id);
    toast.success(`Copied ${cert.certification_number}`);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleIssueCertificate = async (e) => {
    e.preventDefault();
    const cleanCertNum = issueForm.certification_number.trim().toUpperCase();
    if (!issueForm.employee_id) {
      toast.error('Please select an employee.');
      return;
    }
    if (!cleanCertNum) {
      toast.error('Please enter a Certification Number.');
      return;
    }
    if (!issueForm.file) {
      toast.error('Please select a certificate file.');
      return;
    }

    const duplicate = certificates.find(
      c => (c.certification_number || '').toUpperCase() === cleanCertNum
    );
    if (duplicate) {
      toast.error(`Certificate number "${cleanCertNum}" is already issued.`);
      return;
    }

    setSubmittingIssue(true);
    try {
      const file = issueForm.file;
      const fileExt = file.name.split('.').pop();
      const fileName = `${issueForm.employee_id}-${cleanCertNum}-${Date.now()}.${fileExt}`;
      let publicUrl = '';

      try {
        const { error: uploadError } = await supabase.storage
          .from('employee-certs')
          .upload(fileName, file);
        if (uploadError) throw uploadError;

        const { data: { publicUrl: url } } = supabase.storage
          .from('employee-certs')
          .getPublicUrl(fileName);
        publicUrl = url;
      } catch (storageErr) {
        console.warn('Supabase storage upload failed, using Object URL fallback', storageErr);
        publicUrl = URL.createObjectURL(file);
      }

      const newCert = {
        id: 'cert_' + Date.now(),
        employee_id: issueForm.employee_id,
        certification_number: cleanCertNum,
        name: file.name,
        url: publicUrl
      };

      const { error: insertError } = await supabase
        .from('certificates')
        .insert(newCert);
      if (insertError) throw insertError;

      toast.success(`Certificate ${cleanCertNum} issued successfully!`);
      setIsIssueModalOpen(false);
      setIssueForm({ employee_id: '', certification_number: '', file: null });
      await fetchCertificates();
    } catch (err) {
      console.error(err);
      toast.error('Failed to issue certificate: ' + err.message);
    } finally {
      setSubmittingIssue(false);
    }
  };

  const openEditModal = (cert) => {
    setEditingCert(cert);
    setEditForm({
      employee_id: cert.employee_id || '',
      certification_number: cert.certification_number || '',
      name: cert.name || ''
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingCert) return;
    const cleanCertNum = editForm.certification_number.trim().toUpperCase();
    if (!cleanCertNum) {
      toast.error('Certification Number cannot be empty.');
      return;
    }

    const duplicate = certificates.find(
      c => c.id !== editingCert.id && (c.certification_number || '').toUpperCase() === cleanCertNum
    );
    if (duplicate) {
      toast.error(`Certificate number "${cleanCertNum}" is already assigned to another record.`);
      return;
    }

    setSavingEdit(true);
    try {
      const { error } = await supabase
        .from('certificates')
        .update({
          employee_id: editForm.employee_id,
          certification_number: cleanCertNum,
          name: editForm.name.trim() || editingCert.name
        })
        .eq('id', editingCert.id);

      if (error) throw error;
      toast.success('Certificate updated successfully!');
      setEditingCert(null);
      await fetchCertificates();
    } catch (err) {
      console.error(err);
      toast.error('Failed to update certificate: ' + err.message);
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteCertificate = async (cert) => {
    if (!confirm(`Revoke and delete certificate ${cert.certification_number} for ${cert.empName}?`)) {
      return;
    }
    try {
      const { error } = await supabase
        .from('certificates')
        .delete()
        .eq('id', cert.id);
      if (error) throw error;

      setCertificates(prev => prev.filter(c => c.id !== cert.id));
      setSelectedIds(prev => prev.filter(id => id !== cert.id));
      toast.success('Certificate deleted successfully.');
    } catch (err) {
      toast.error('Failed to delete certificate: ' + err.message);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (!confirm(`Are you sure you want to delete ${selectedIds.length} selected certificates?`)) {
      return;
    }
    try {
      const { error } = await supabase
        .from('certificates')
        .delete()
        .in('id', selectedIds);
      if (error) throw error;

      setCertificates(prev => prev.filter(c => !selectedIds.includes(c.id)));
      toast.success(`Deleted ${selectedIds.length} certificates.`);
      setSelectedIds([]);
    } catch (err) {
      toast.error('Bulk delete failed: ' + err.message);
    }
  };

  const toggleSelectAll = () => {
    if (filteredAndSorted.length > 0 && selectedIds.length === filteredAndSorted.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredAndSorted.map(c => c.id));
    }
  };

  const toggleSelectRow = (id) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleExportCSV = () => {
    if (filteredAndSorted.length === 0) {
      toast.error('No certificates to export.');
      return;
    }
    const headers = [
      'S.No.',
      'Certificate Number',
      'Employee Name',
      'Registration Number',
      'Role',
      'Department',
      'Joining Date',
      'Certificate File',
      'Issued Date'
    ];
    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = filteredAndSorted.map((item, idx) => [
      idx + 1,
      item.certification_number || '',
      item.empName,
      item.empRegNo || '-',
      item.empRole || '-',
      item.empDept || '-',
      item.empJoiningDate || '-',
      item.name || '-',
      item.issuedTs ? new Date(item.issuedTs).toISOString().split('T')[0] : '-'
    ].map(escapeCsv).join(','));

    const csvContent = [headers.map(escapeCsv).join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `certificates_export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast.success('Certificates exported to CSV!');
  };

  return (
    <div className="flex flex-col gap-6">
      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white/75 backdrop-blur-md border border-[#e6eae7] rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#64706a]">Total Certificates Issued</p>
            <h3 className="text-2xl sm:text-3xl font-black text-[#111815] mt-1">{stats.total}</h3>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-[#eaf3ee] border border-[#d0e5d9] flex items-center justify-center text-[#14452f]">
            <Award className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white/75 backdrop-blur-md border border-[#e6eae7] rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#64706a]">Certified Employees</p>
            <h3 className="text-2xl sm:text-3xl font-black text-[#111815] mt-1">
              {stats.certifiedEmployees}
              <span className="text-sm font-semibold text-[#64706a] ml-1.5">/ {employees.length}</span>
            </h3>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-cyan-50 border border-cyan-200 flex items-center justify-center text-cyan-700">
            <User className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white/75 backdrop-blur-md border border-[#e6eae7] rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div className="min-w-0 pr-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#64706a]">Latest Issued</p>
            <h3 className="text-base sm:text-lg font-black text-[#14452f] mt-1 truncate">
              {stats.latest ? stats.latest.certification_number : 'None yet'}
            </h3>
            <p className="text-xs font-medium text-[#64706a] truncate">
              {stats.latest ? `${stats.latest.empName}${stats.latest.empRegNo ? ` (${stats.latest.empRegNo})` : ''}` : 'Issue a certificate to begin'}
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 shrink-0">
            <FileText className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Main Management Panel */}
      <div className="w-full bg-white/75 backdrop-blur-md border border-[#e6eae7] rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-7 shadow-sm flex flex-col gap-5">
        {/* Top Header + Actions */}
        <div className="border-b border-slate-200/80 pb-4 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div>
            <h4 className="text-base sm:text-xl font-black text-slate-900 flex items-center gap-2">
              <Award className="w-5 h-5 text-[#14452f]" />
              Certificate Management ({filteredAndSorted.length})
            </h4>
            <p className="text-xs text-[#64706a] mt-0.5">
              Track all issued certificate numbers, employee registration IDs, joining dates, and manage credentials.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 w-full lg:w-auto">
            {selectedIds.length > 0 && (
              <button
                type="button"
                onClick={handleBulkDelete}
                className="bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete ({selectedIds.length})
              </button>
            )}
            <button
              type="button"
              onClick={fetchCertificates}
              className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
              title="Refresh certificates"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
            </button>
            <button
              type="button"
              onClick={handleExportCSV}
              className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-[#14452f]" /> Export CSV
            </button>
            <button
              type="button"
              onClick={() => setIsIssueModalOpen(true)}
              className="bg-[#14452f] hover:bg-[#0f3624] text-white px-4 py-2 rounded-xl text-xs font-bold transition-colors shadow-md cursor-pointer flex items-center gap-1.5 ml-auto sm:ml-0"
            >
              <Plus className="w-4 h-4" /> Issue Certificate
            </button>
          </div>
        </div>

        {/* Search, Filter & Serial/Field Sort Controls */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search certificate no, employee name, reg no..."
              className="w-full pl-10 pr-8 py-2.5 bg-slate-50/90 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#14452f] focus:bg-white transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="md:col-span-3 relative">
            <Filter className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 bg-slate-50/90 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 outline-none focus:border-[#14452f] focus:bg-white transition-all cursor-pointer"
            >
              <option value="all">All Departments</option>
              {departments.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>

          <div className="md:col-span-4 flex items-center gap-2">
            <div className="flex-1 relative">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort certificates by"
                className="w-full pl-9 pr-3 py-2.5 bg-slate-50/90 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 outline-none focus:border-[#14452f] focus:bg-white transition-all cursor-pointer"
              >
                {SORT_OPTIONS.map(opt => (
                  <option key={opt.value} value={opt.value}>
                    Sort: {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={() => setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'))}
              className="px-3 py-2.5 bg-slate-50 hover:bg-[#eaf3ee] border border-slate-200 hover:border-[#d0e5d9] rounded-xl text-xs font-bold text-slate-700 hover:text-[#14452f] transition-colors cursor-pointer flex items-center gap-1 shrink-0"
              title={`Order: ${sortOrder === 'asc' ? 'Ascending' : 'Descending'}`}
            >
              {sortOrder === 'asc' ? (
                <>
                  <ArrowUp className="w-3.5 h-3.5" /> Asc
                </>
              ) : (
                <>
                  <ArrowDown className="w-3.5 h-3.5" /> Desc
                </>
              )}
            </button>
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="py-14 flex flex-col items-center justify-center gap-3 text-slate-500">
            <div className="w-8 h-8 border-4 border-[#14452f] border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-semibold">Loading issued certificates...</span>
          </div>
        ) : (
          <>
            {/* Mobile Cards View (< md) */}
            <div className="md:hidden divide-y divide-slate-100">
              {filteredAndSorted.map((cert, idx) => (
                <div
                  key={cert.id}
                  className={`p-4 flex flex-col gap-3 rounded-2xl transition-colors ${
                    selectedIds.includes(cert.id) ? 'bg-[#eaf3ee]/70 border border-[#d0e5d9]' : 'hover:bg-slate-50/70'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(cert.id)}
                        onChange={() => toggleSelectRow(cert.id)}
                        className="w-4 h-4 rounded border-gray-400 text-[#14452f] focus:ring-[#14452f] cursor-pointer shrink-0"
                      />
                      <span className="text-xs font-black text-slate-400">#{idx + 1}</span>
                      <span className="inline-flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 text-emerald-900 px-2.5 py-1 rounded-lg text-xs font-black tracking-wide">
                        <Award className="w-3.5 h-3.5 text-emerald-600" />
                        {cert.certification_number}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyCertNumber(cert)}
                        className="p-1 text-slate-400 hover:text-[#14452f] cursor-pointer"
                        title="Copy Certificate Number"
                      >
                        {copiedId === cert.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditModal(cert)}
                        className="p-1.5 hover:bg-slate-100 text-slate-600 rounded-lg cursor-pointer"
                        title="Edit Certificate"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCertificate(cert)}
                        className="p-1.5 hover:bg-rose-50 text-rose-600 rounded-lg cursor-pointer"
                        title="Delete Certificate"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                      {cert.empProfilePic ? (
                        <img src={cert.empProfilePic} alt={cert.empName} className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-5 h-5 text-slate-500" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h5 className="text-sm font-bold text-slate-900 truncate">{cert.empName}</h5>
                      <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                        <span className="text-[11px] font-bold text-cyan-800 bg-cyan-50 border border-cyan-200 px-1.5 py-0.5 rounded">
                          Reg: {cert.empRegNo || 'N/A'}
                        </span>
                        {cert.empRole && (
                          <span className="text-[11px] text-slate-500 truncate">{cert.empRole}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70 flex flex-col gap-1.5 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500">Joining Date:</span>
                      <span className="font-semibold text-slate-800">{formatDisplayDate(cert.empJoiningDate)}</span>
                    </div>
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-slate-500 shrink-0">File:</span>
                      <span className="font-semibold text-slate-800 truncate">{cert.name || '-'}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleViewCertificate(cert)}
                      className="flex-1 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> View
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadCertificate(cert)}
                      className="flex-1 py-2 rounded-xl bg-[#eaf3ee] hover:bg-[#d7eadf] text-[#14452f] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" /> Download
                    </button>
                  </div>
                </div>
              ))}

              {filteredAndSorted.length === 0 && (
                <div className="py-12 text-center text-slate-400 text-xs italic">
                  No certificates match your current filter.
                </div>
              )}
            </div>

            {/* Desktop Table View (>= md) */}
            <div className="hidden md:block overflow-x-auto custom-scrollbar">
              <table className="w-full text-left border-collapse min-w-[980px]">
                <thead className="border-b border-slate-200/80 bg-slate-50/90">
                  <tr className="text-slate-600 font-bold text-xs uppercase tracking-wider">
                    <th className="px-4 py-3.5 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={filteredAndSorted.length > 0 && selectedIds.length === filteredAndSorted.length}
                        onChange={toggleSelectAll}
                        className="w-4 h-4 rounded border-gray-400 text-[#14452f] focus:ring-[#14452f] cursor-pointer"
                      />
                    </th>
                    <th
                      onClick={() => handleColumnSort('serial')}
                      className="px-4 py-3.5 whitespace-nowrap cursor-pointer hover:text-[#14452f] select-none"
                    >
                      S.No. {renderSortIcon('serial')}
                    </th>
                    <th
                      onClick={() => handleColumnSort('certification_number')}
                      className="px-4 py-3.5 whitespace-nowrap cursor-pointer hover:text-[#14452f] select-none"
                    >
                      Certificate No. {renderSortIcon('certification_number')}
                    </th>
                    <th
                      onClick={() => handleColumnSort('name')}
                      className="px-4 py-3.5 whitespace-nowrap cursor-pointer hover:text-[#14452f] select-none"
                    >
                      Employee &amp; Reg. No. {renderSortIcon('name')}
                    </th>
                    <th
                      onClick={() => handleColumnSort('registration_no')}
                      className="px-4 py-3.5 whitespace-nowrap cursor-pointer hover:text-[#14452f] select-none"
                    >
                      Reg. No. {renderSortIcon('registration_no')}
                    </th>
                    <th
                      onClick={() => handleColumnSort('joining_date')}
                      className="px-4 py-3.5 whitespace-nowrap cursor-pointer hover:text-[#14452f] select-none"
                    >
                      Joining Date {renderSortIcon('joining_date')}
                    </th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Certificate File</th>
                    <th className="px-4 py-3.5 whitespace-nowrap text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredAndSorted.map((cert, idx) => (
                    <tr
                      key={cert.id}
                      className={`transition-colors ${
                        selectedIds.includes(cert.id) ? 'bg-[#eaf3ee]/60' : 'hover:bg-slate-50/80'
                      }`}
                    >
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(cert.id)}
                          onChange={() => toggleSelectRow(cert.id)}
                          className="w-4 h-4 rounded border-gray-400 text-[#14452f] focus:ring-[#14452f] cursor-pointer"
                        />
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap font-bold text-slate-500 text-xs">
                        {idx + 1}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 text-emerald-900 px-2.5 py-1 rounded-lg text-xs font-black tracking-wide">
                          <Award className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>{cert.certification_number}</span>
                          <button
                            type="button"
                            onClick={() => handleCopyCertNumber(cert)}
                            className="ml-1 text-emerald-700/60 hover:text-emerald-900 cursor-pointer"
                            title="Copy Certificate Number"
                          >
                            {copiedId === cert.id ? (
                              <Check className="w-3 h-3 text-emerald-700" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3 min-w-[200px]">
                          <div className="w-9 h-9 rounded-full overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                            {cert.empProfilePic ? (
                              <img src={cert.empProfilePic} alt={cert.empName} className="w-full h-full object-cover" />
                            ) : (
                              <User className="w-4 h-4 text-slate-500" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 text-xs sm:text-sm truncate">
                              {cert.empName}
                            </div>
                            <div className="text-[11px] text-slate-500 truncate">
                              {cert.empRole || '-'}{cert.empDept ? ` • ${cert.empDept}` : ''}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-cyan-50 text-cyan-800 border border-cyan-200">
                          {cert.empRegNo || 'N/A'}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-xs font-semibold text-slate-700">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          <span>{formatDisplayDate(cert.empJoiningDate)}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 max-w-[220px]">
                        <div className="truncate text-xs font-semibold text-slate-700" title={cert.name}>
                          {cert.name || 'Certificate File'}
                        </div>
                        {cert.issuedTs > 0 && (
                          <div className="text-[10px] text-slate-400">
                            Issued: {formatDisplayDate(new Date(cert.issuedTs).toISOString())}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleViewCertificate(cert)}
                            className="p-2 rounded-lg hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
                            title="View Certificate"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDownloadCertificate(cert)}
                            className="p-2 rounded-lg hover:bg-[#eaf3ee] text-[#14452f] transition-colors cursor-pointer"
                            title="Download Certificate"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(cert)}
                            className="p-2 rounded-lg hover:bg-amber-50 text-amber-700 transition-colors cursor-pointer"
                            title="Edit Certificate"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCertificate(cert)}
                            className="p-2 rounded-lg hover:bg-rose-50 text-rose-600 transition-colors cursor-pointer"
                            title="Revoke / Delete Certificate"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {filteredAndSorted.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-6 py-12 text-center text-slate-400 italic text-xs">
                        No certificates found matching your search or filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Issue Certificate Modal */}
      {isIssueModalOpen && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={() => setIsIssueModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl sm:rounded-3xl w-full max-w-lg p-5 sm:p-7 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <div>
                <h3 className="text-lg sm:text-xl font-black text-slate-900">Issue New Certificate</h3>
                <p className="text-xs text-slate-500 mt-0.5">Assign a unique certificate number to an employee</p>
              </div>
              <button
                type="button"
                onClick={() => setIsIssueModalOpen(false)}
                className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleIssueCertificate} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  Select Employee *
                </label>
                <select
                  required
                  value={issueForm.employee_id}
                  onChange={(e) => setIssueForm({ ...issueForm, employee_id: e.target.value })}
                  className="bg-slate-50 border border-slate-200 p-3 rounded-xl text-sm font-semibold text-slate-900 outline-none focus:border-[#14452f]"
                >
                  <option value="">-- Choose Employee --</option>
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} {emp.registration_no ? `(${emp.registration_no})` : ''} {emp.role ? `- ${emp.role}` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  Certificate Number *
                </label>
                <input
                  type="text"
                  required
                  value={issueForm.certification_number}
                  onChange={(e) => setIssueForm({ ...issueForm, certification_number: e.target.value.toUpperCase() })}
                  placeholder="e.g. MAC-CERT-2026-001"
                  className="bg-slate-50 border border-slate-200 p-3 rounded-xl text-sm font-bold text-slate-900 uppercase outline-none focus:border-[#14452f]"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  Certificate File (PDF / Image) *
                </label>
                <label className="border-2 border-dashed border-slate-300 hover:border-[#14452f] bg-slate-50 hover:bg-[#eaf3ee]/40 rounded-xl p-4 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-colors text-center">
                  <Upload className="w-5 h-5 text-[#14452f]" />
                  <span className="text-xs font-bold text-slate-700">
                    {issueForm.file ? issueForm.file.name : 'Click to upload certificate file'}
                  </span>
                  <span className="text-[11px] text-slate-400">Supports PDF, JPG, JPEG, PNG</span>
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => setIssueForm({ ...issueForm, file: e.target.files?.[0] || null })}
                    className="hidden"
                  />
                </label>
              </div>

              <button
                type="submit"
                disabled={submittingIssue}
                className="w-full py-3.5 mt-2 bg-[#14452f] hover:bg-[#0f3624] disabled:opacity-60 text-white rounded-xl font-bold text-xs uppercase tracking-wider shadow-lg transition-all cursor-pointer"
              >
                {submittingIssue ? 'Issuing Certificate...' : 'Issue & Register Certificate'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Edit Certificate Modal */}
      {editingCert && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={() => setEditingCert(null)}
        >
          <div
            className="bg-white rounded-2xl sm:rounded-3xl w-full max-w-lg p-5 sm:p-7 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <div>
                <h3 className="text-lg sm:text-xl font-black text-slate-900">Edit Certificate</h3>
                <p className="text-xs text-slate-500 mt-0.5">Update certificate number, assigned employee, or label</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingCert(null)}
                className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  Assigned Employee
                </label>
                <select
                  required
                  value={editForm.employee_id}
                  onChange={(e) => setEditForm({ ...editForm, employee_id: e.target.value })}
                  className="bg-slate-50 border border-slate-200 p-3 rounded-xl text-sm font-semibold text-slate-900 outline-none focus:border-[#14452f]"
                >
                  <option value="">-- Choose Employee --</option>
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} {emp.registration_no ? `(${emp.registration_no})` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  Certificate Number
                </label>
                <input
                  type="text"
                  required
                  value={editForm.certification_number}
                  onChange={(e) => setEditForm({ ...editForm, certification_number: e.target.value.toUpperCase() })}
                  className="bg-slate-50 border border-slate-200 p-3 rounded-xl text-sm font-bold text-slate-900 uppercase outline-none focus:border-[#14452f]"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  Certificate Title / File Name
                </label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="bg-slate-50 border border-slate-200 p-3 rounded-xl text-sm font-semibold text-slate-900 outline-none focus:border-[#14452f]"
                />
              </div>

              <div className="flex items-center gap-3 mt-2">
                <button
                  type="button"
                  onClick={() => setEditingCert(null)}
                  className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs uppercase tracking-wider cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="flex-1 py-3 bg-[#14452f] hover:bg-[#0f3624] disabled:opacity-60 text-white rounded-xl font-bold text-xs uppercase tracking-wider shadow-lg cursor-pointer"
                >
                  {savingEdit ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CertificateManagement;
