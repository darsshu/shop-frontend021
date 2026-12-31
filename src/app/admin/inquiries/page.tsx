'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  Search,
  Phone,
  MessageCircle,
  Trash2,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Loader2,
  AlertCircle,
  RefreshCw,
  SlidersHorizontal,
  Copy,
  Check,
  Mail,
  Building2,
  StickyNote,
  Calendar,
  Inbox,
  CheckCircle2,
} from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { apiRequest, ApiError } from '@/lib/client-api';
import {
  buildAdminFollowUpWhatsAppUrl,
  formatDate,
  formatDateTime,
  formatDisplayPhone,
} from '@/lib/utils';
import {
  INQUIRY_STATUSES,
  type InquiryCounts,
  type InquiryRecord,
  type InquiryStatus,
} from '@/types';

const PAGE_LIMIT = 10;

type SummaryKey = 'Total' | InquiryStatus;

type ToastState = {
  message: string;
  tone: 'success' | 'error';
} | null;

const STATUS_STYLES: Record<
  InquiryStatus,
  { badge: string; dot: string; activeDot: string }
> = {
  New: {
    badge: 'bg-ink text-white border-ink',
    dot: 'bg-emerald-400',
    activeDot: 'bg-emerald-400',
  },
  Contacted: {
    badge: 'bg-blue-50 text-blue-800 border-blue-200',
    dot: 'bg-blue-500',
    activeDot: 'bg-white',
  },
  'In Progress': {
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    dot: 'bg-amber-500',
    activeDot: 'bg-white',
  },
  Converted: {
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    dot: 'bg-emerald-600',
    activeDot: 'bg-white',
  },
  Rejected: {
    badge: 'bg-surface text-muted border-line',
    dot: 'bg-silver',
    activeDot: 'bg-white',
  },
};

function StatusPill({
  status,
  trailing,
}: {
  status: InquiryStatus;
  trailing?: React.ReactNode;
}) {
  const style = STATUS_STYLES[status] || {
    badge: 'bg-surface text-ink border-line',
    dot: 'bg-silver',
    activeDot: 'bg-white',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-medium whitespace-nowrap ${style.badge}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full shrink-0 ${style.dot}`}
        aria-hidden="true"
      />
      <span>{status}</span>
      {trailing}
    </span>
  );
}

function toDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatRelativeDate(dateString?: string): string {
  if (!dateString) return '—';
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return '—';

  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffHr = Math.floor(diffMs / 3600000);

  if (diffMs >= 0 && diffMin < 1) return 'Just now';
  if (diffMs >= 0 && diffMin < 60) return `${diffMin}m ago`;

  const todayStart = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  ).getTime();
  const yesterdayStart = todayStart - 86400000;
  const dateStart = new Date(
    d.getFullYear(),
    d.getMonth(),
    d.getDate()
  ).getTime();

  if (dateStart === todayStart) {
    return diffHr > 0 && diffHr < 24 ? `${diffHr}h ago` : 'Today';
  }
  if (dateStart === yesterdayStart) return 'Yesterday';

  const diffDays = Math.round((todayStart - dateStart) / 86400000);
  if (diffDays > 1 && diffDays < 7) return `${diffDays}d ago`;

  return formatDate(dateString);
}

export default function AdminInquiriesPage() {
  const [items, setItems] = useState<InquiryRecord[]>([]);
  const [counts, setCounts] = useState<InquiryCounts | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [showDates, setShowDates] = useState(false);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState>(null);

  const [selected, setSelected] = useState<InquiryRecord | null>(null);
  const [savingStatusId, setSavingStatusId] = useState<string | null>(null);
  const [savingNotes, setSavingNotes] = useState(false);
  const [adminNotes, setAdminNotes] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<InquiryRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchIdRef = useRef(0);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback(
    (message: string, tone: 'success' | 'error' = 'success') => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      setToast({ message, tone });
      toastTimerRef.current = setTimeout(() => setToast(null), 2600);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch((prev) => {
        if (prev !== searchInput) {
          setPage(1);
          return searchInput;
        }
        return prev;
      });
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchInquiries = useCallback(
    async (options?: { silent?: boolean }) => {
      const requestId = ++fetchIdRef.current;
      const silent = options?.silent ?? false;

      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(PAGE_LIMIT),
        });
        if (search.trim()) params.set('search', search.trim());
        if (statusFilter) params.set('status', statusFilter);
        if (fromDate) params.set('from', fromDate);
        if (toDate) params.set('to', toDate);

        const res = await apiRequest<{
          success: boolean;
          data: {
            items: InquiryRecord[];
            counts?: InquiryCounts;
            pagination: { page: number; totalPages: number; total: number };
          };
        }>(`/admin/inquiries?${params.toString()}`);

        if (requestId !== fetchIdRef.current) return;

        setItems(res.data.items);
        if (res.data.counts) setCounts(res.data.counts);
        setTotalPages(Math.max(1, res.data.pagination.totalPages));
        setTotal(res.data.pagination.total);
      } catch (err) {
        if (requestId !== fetchIdRef.current) return;
        setError(
          err instanceof ApiError ? err.message : 'Unable to load inquiries.'
        );
      } finally {
        if (requestId === fetchIdRef.current) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [page, search, statusFilter, fromDate, toDate]
  );

  useEffect(() => {
    fetchInquiries();
  }, [fetchInquiries]);

  useEffect(() => {
    if (!selected && !deleteTarget) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (deleteTarget && !deleting) {
          setDeleteTarget(null);
        } else if (selected) {
          setSelected(null);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selected, deleteTarget, deleting]);

  const openDetails = (inq: InquiryRecord) => {
    setSelected(inq);
    setAdminNotes(inq.adminNotes || '');
  };

  const selectedIndex = useMemo(() => {
    if (!selected) return -1;
    return items.findIndex((i) => i._id === selected._id);
  }, [items, selected]);

  const goToAdjacent = (direction: -1 | 1) => {
    if (selectedIndex === -1) return;
    const next = items[selectedIndex + direction];
    if (next) openDetails(next);
  };

  const handleCopy = async (text: string, key: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      showToast(`${label} copied`);
      setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1600);
    } catch {
      showToast('Unable to copy', 'error');
    }
  };

  const handleStatusChange = async (id: string, status: InquiryStatus) => {
    setSavingStatusId(id);
    setError(null);
    try {
      const res = await apiRequest<{ success: boolean; data: InquiryRecord }>(
        `/admin/inquiries/${id}`,
        { method: 'PATCH', body: { status } }
      );
      setItems((prev) =>
        prev.map((item) => (item._id === id ? res.data : item))
      );
      if (selected?._id === id) setSelected(res.data);
      showToast(`Marked as ${status}`);
      fetchInquiries({ silent: true });
    } catch (err) {
      const msg =
        err instanceof ApiError ? err.message : 'Failed to update status.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSavingStatusId(null);
    }
  };

  const handleSaveNotes = async () => {
    if (!selected) return;
    setSavingNotes(true);
    setError(null);
    try {
      const res = await apiRequest<{ success: boolean; data: InquiryRecord }>(
        `/admin/inquiries/${selected._id}`,
        { method: 'PATCH', body: { adminNotes } }
      );
      setItems((prev) =>
        prev.map((item) => (item._id === selected._id ? res.data : item))
      );
      setSelected(res.data);
      setAdminNotes(res.data.adminNotes || '');
      showToast('Notes saved');
    } catch (err) {
      const msg =
        err instanceof ApiError ? err.message : 'Failed to save notes.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSavingNotes(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError(null);
    try {
      await apiRequest(`/admin/inquiries/${deleteTarget._id}`, {
        method: 'DELETE',
      });
      const deletedName = deleteTarget.name;
      const wasLastOnPage = items.length === 1 && page > 1;
      setDeleteTarget(null);
      if (selected?._id === deleteTarget._id) setSelected(null);
      showToast(`Deleted ${deletedName}'s inquiry`);
      if (wasLastOnPage) {
        setPage((p) => Math.max(1, p - 1));
      } else {
        fetchInquiries({ silent: true });
      }
    } catch (err) {
      const msg =
        err instanceof ApiError ? err.message : 'Failed to delete inquiry.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setDeleting(false);
    }
  };

  const applyDatePreset = (preset: 'today' | '7d' | '30d') => {
    const today = new Date();
    const start = new Date(today);
    if (preset === '7d') start.setDate(today.getDate() - 6);
    if (preset === '30d') start.setDate(today.getDate() - 29);

    setPage(1);
    setFromDate(toDateInputValue(start));
    setToDate(toDateInputValue(today));
  };

  const clearAllFilters = () => {
    setSearchInput('');
    setSearch('');
    setStatusFilter('');
    setFromDate('');
    setToDate('');
    setPage(1);
  };

  const handleSummaryClick = (key: SummaryKey) => {
    setPage(1);
    if (key === 'Total') {
      setStatusFilter('');
    } else {
      setStatusFilter((prev) => (prev === key ? '' : key));
    }
  };

  const getCustomerWhatsApp = (inq: InquiryRecord) =>
    buildAdminFollowUpWhatsAppUrl({
      customerPhone: inq.phone,
      customerName: inq.name,
      productName: inq.productName,
    });

  const dateFilterCount = (fromDate ? 1 : 0) + (toDate ? 1 : 0);
  const hasActiveFilters = Boolean(
    search.trim() || statusFilter || fromDate || toDate
  );
  const startEntry = total === 0 ? 0 : (page - 1) * PAGE_LIMIT + 1;
  const endEntry = Math.min(page * PAGE_LIMIT, total);
  const notesChanged = selected
    ? adminNotes !== (selected.adminNotes || '')
    : false;

  const summaryItems: Array<{ key: SummaryKey; label: string; value: number }> =
    counts
      ? [
          { key: 'Total', label: 'All', value: counts.Total },
          { key: 'New', label: 'New', value: counts.New },
          { key: 'Contacted', label: 'Contacted', value: counts.Contacted },
          {
            key: 'In Progress',
            label: 'In Progress',
            value: counts['In Progress'],
          },
          { key: 'Converted', label: 'Converted', value: counts.Converted },
          { key: 'Rejected', label: 'Rejected', value: counts.Rejected },
        ]
      : [];

  return (
    <AdminShell>
      <div className="space-y-4 sm:space-y-5 max-w-6xl">
        {/* Header */}
        <div className="flex items-end justify-between gap-3 border-b border-line pb-4">
          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
              Leads &amp; Requests
            </p>
            <div className="flex items-baseline gap-2 mt-0.5">
              <h1 className="font-display text-2xl sm:text-3xl font-medium text-ink">
                Inquiries
              </h1>
              <span className="text-sm font-medium text-muted tabular-nums">
                ({total})
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => fetchInquiries({ silent: true })}
            disabled={loading || refreshing}
            aria-label="Refresh inquiries"
            className="inline-flex items-center gap-2 min-h-[40px] px-3 rounded-lg border border-line bg-white text-xs font-medium text-ink hover:border-ink transition-colors disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>

        {/* Clickable Status Summary Strip (Compact 3x2 mobile / 6x1 desktop) */}
        {counts && (
          <div
            role="group"
            aria-label="Filter inquiries by status"
            className="grid grid-cols-3 lg:grid-cols-6 gap-2"
          >
            {summaryItems.map(({ key, label, value }) => {
              const isActive =
                key === 'Total' ? !statusFilter : statusFilter === key;
              const dotClass =
                key === 'Total'
                  ? ''
                  : isActive
                  ? STATUS_STYLES[key].activeDot
                  : STATUS_STYLES[key].dot;

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleSummaryClick(key)}
                  aria-pressed={isActive}
                  className={`text-left rounded-lg border px-3 py-2 transition-all cursor-pointer ${
                    isActive
                      ? 'bg-ink text-white border-ink shadow-xs'
                      : 'bg-white text-ink border-line hover:border-ink/40'
                  }`}
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    {key !== 'Total' && (
                      <span
                        className={`h-1.5 w-1.5 rounded-full shrink-0 ${dotClass}`}
                        aria-hidden="true"
                      />
                    )}
                    <span
                      className={`text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.06em] truncate ${
                        isActive ? 'text-white/80' : 'text-muted'
                      }`}
                    >
                      {label}
                    </span>
                  </div>
                  <p className="font-display text-xl sm:text-2xl font-medium tabular-nums leading-tight mt-0.5">
                    {value}
                  </p>
                </button>
              );
            })}
          </div>
        )}

        {/* Search & Date Filter Bar */}
        <div className="bg-white border border-line rounded-lg p-3 sm:p-4 space-y-3">
          <div className="flex flex-col lg:flex-row gap-2.5">
            <div className="flex gap-2 flex-1 min-w-0">
              <div className="relative flex-1 min-w-0">
                <Search
                  className="h-4 w-4 text-silver absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  autoComplete="off"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search name, phone, email..."
                  className="w-full min-h-[42px] pl-9 pr-9 rounded-lg border border-line bg-surface/40 text-sm text-ink placeholder:text-muted/70 focus:bg-white focus:border-ink focus:outline-none transition-colors"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchInput('');
                      setSearch('');
                      setPage(1);
                    }}
                    aria-label="Clear search"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-7 w-7 items-center justify-center rounded-md text-muted hover:text-ink hover:bg-surface"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setShowDates((prev) => !prev)}
                aria-expanded={showDates}
                className={`lg:hidden inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 rounded-lg border text-xs font-medium shrink-0 transition-colors ${
                  showDates || dateFilterCount > 0
                    ? 'border-ink bg-ink text-white'
                    : 'border-line bg-white text-ink hover:border-ink'
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Dates</span>
                {dateFilterCount > 0 && (
                  <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-white text-ink text-[10px] font-semibold px-1">
                    {dateFilterCount}
                  </span>
                )}
              </button>
            </div>

            {/* Desktop Inline Date Pickers */}
            <div className="hidden lg:flex items-center gap-2 shrink-0">
              <div className="flex items-center gap-1.5">
                <label
                  htmlFor="inq-from-desktop"
                  className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted"
                >
                  From
                </label>
                <input
                  id="inq-from-desktop"
                  type="date"
                  value={fromDate}
                  max={toDate || undefined}
                  onChange={(e) => {
                    setPage(1);
                    setFromDate(e.target.value);
                  }}
                  className="min-h-[42px] px-2.5 rounded-lg border border-line bg-white text-xs text-ink focus:border-ink focus:outline-none"
                />
              </div>
              <div className="flex items-center gap-1.5">
                <label
                  htmlFor="inq-to-desktop"
                  className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted"
                >
                  To
                </label>
                <input
                  id="inq-to-desktop"
                  type="date"
                  value={toDate}
                  min={fromDate || undefined}
                  onChange={(e) => {
                    setPage(1);
                    setToDate(e.target.value);
                  }}
                  className="min-h-[42px] px-2.5 rounded-lg border border-line bg-white text-xs text-ink focus:border-ink focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Mobile Collapsible Date Filters */}
          {showDates && (
            <div className="lg:hidden pt-3 border-t border-line space-y-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-muted mr-1">Quick:</span>
                {(
                  [
                    ['today', 'Today'],
                    ['7d', 'Last 7 days'],
                    ['30d', 'Last 30 days'],
                  ] as const
                ).map(([preset, label]) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => applyDatePreset(preset)}
                    className="min-h-[30px] px-2.5 rounded-md border border-line bg-surface/60 text-xs font-medium text-ink hover:border-ink"
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label
                    htmlFor="inq-from-mobile"
                    className="block text-[11px] font-medium uppercase tracking-[0.06em] text-muted"
                  >
                    From date
                  </label>
                  <input
                    id="inq-from-mobile"
                    type="date"
                    value={fromDate}
                    max={toDate || undefined}
                    onChange={(e) => {
                      setPage(1);
                      setFromDate(e.target.value);
                    }}
                    className="w-full min-h-[42px] px-2.5 rounded-lg border border-line bg-white text-xs text-ink focus:border-ink focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label
                    htmlFor="inq-to-mobile"
                    className="block text-[11px] font-medium uppercase tracking-[0.06em] text-muted"
                  >
                    To date
                  </label>
                  <input
                    id="inq-to-mobile"
                    type="date"
                    value={toDate}
                    min={fromDate || undefined}
                    onChange={(e) => {
                      setPage(1);
                      setToDate(e.target.value);
                    }}
                    className="w-full min-h-[42px] px-2.5 rounded-lg border border-line bg-white text-xs text-ink focus:border-ink focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Desktop Quick Presets + Active Filter Chips */}
          <div className="hidden lg:flex flex-wrap items-center justify-between gap-2 pt-0.5">
              <div className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                <span className="text-[11px] text-muted mr-1">Quick range:</span>
                {(
                  [
                    ['today', 'Today'],
                    ['7d', 'Last 7 days'],
                    ['30d', 'Last 30 days'],
                  ] as const
                ).map(([preset, label]) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => applyDatePreset(preset)}
                    className="px-2 py-1 rounded-md border border-line text-[11px] font-medium text-muted hover:text-ink hover:border-ink transition-colors"
                  >
                    {label}
                  </button>
                ))}
              </div>

              {hasActiveFilters && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {statusFilter && (
                    <button
                      type="button"
                      onClick={() => {
                        setStatusFilter('');
                        setPage(1);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface border border-line text-[11px] font-medium text-ink hover:border-ink"
                    >
                      Status: {statusFilter}
                      <X className="h-3 w-3 text-muted" />
                    </button>
                  )}
                  {search.trim() && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchInput('');
                        setSearch('');
                        setPage(1);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface border border-line text-[11px] font-medium text-ink hover:border-ink"
                    >
                      &ldquo;{search.trim()}&rdquo;
                      <X className="h-3 w-3 text-muted" />
                    </button>
                  )}
                  {fromDate && (
                    <button
                      type="button"
                      onClick={() => {
                        setFromDate('');
                        setPage(1);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface border border-line text-[11px] font-medium text-ink hover:border-ink"
                    >
                      From {formatDate(fromDate)}
                      <X className="h-3 w-3 text-muted" />
                    </button>
                  )}
                  {toDate && (
                    <button
                      type="button"
                      onClick={() => {
                        setToDate('');
                        setPage(1);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface border border-line text-[11px] font-medium text-ink hover:border-ink"
                    >
                      To {formatDate(toDate)}
                      <X className="h-3 w-3 text-muted" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="text-[11px] font-medium text-muted underline underline-offset-2 hover:text-ink px-1"
                  >
                    Clear all
                  </button>
                </div>
              )}
          </div>

          {/* Mobile Active Filter Chips */}
          {hasActiveFilters && (
            <div className="flex lg:hidden flex-wrap items-center gap-1.5 pt-1">
              {statusFilter && (
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter('');
                    setPage(1);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface border border-line text-[11px] font-medium text-ink"
                >
                  {statusFilter}
                  <X className="h-3 w-3 text-muted" />
                </button>
              )}
              {fromDate && (
                <button
                  type="button"
                  onClick={() => {
                    setFromDate('');
                    setPage(1);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface border border-line text-[11px] font-medium text-ink"
                >
                  From {formatDate(fromDate)}
                  <X className="h-3 w-3 text-muted" />
                </button>
              )}
              {toDate && (
                <button
                  type="button"
                  onClick={() => {
                    setToDate('');
                    setPage(1);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface border border-line text-[11px] font-medium text-ink"
                >
                  To {formatDate(toDate)}
                  <X className="h-3 w-3 text-muted" />
                </button>
              )}
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-[11px] font-medium text-muted underline underline-offset-2 px-1"
              >
                Clear all
              </button>
            </div>
          )}
        </div>

        {/* Error Alert */}
        {error && (
          <div
            role="alert"
            className="flex items-start justify-between gap-3 rounded-lg border border-red-200 bg-red-50 text-red-800 px-4 py-3 text-sm"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle
                className="h-4 w-4 shrink-0 mt-0.5 text-red-600"
                aria-hidden="true"
              />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => fetchInquiries()}
              className="text-xs font-medium underline underline-offset-2 shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading Skeleton */}
        {loading ? (
          <div
            className="space-y-3"
            aria-busy="true"
            aria-label="Loading inquiries"
          >
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="bg-white border border-line rounded-lg p-4 space-y-3 animate-pulse"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-2 flex-1">
                    <div className="h-4 w-32 bg-surface rounded" />
                    <div className="h-3 w-28 bg-surface rounded" />
                  </div>
                  <div className="h-6 w-20 bg-surface rounded-full" />
                </div>
                <div className="h-12 w-full bg-surface rounded-md" />
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-line">
                  <div className="h-10 bg-surface rounded-lg" />
                  <div className="h-10 bg-surface rounded-lg" />
                  <div className="h-10 bg-surface rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="bg-white border border-line rounded-lg px-6 py-12 text-center space-y-3">
            <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-surface text-muted">
              <Inbox className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h2 className="font-display text-lg font-medium text-ink">
                {hasActiveFilters ? 'No matching inquiries' : 'No inquiries yet'}
              </h2>
              <p className="text-sm text-muted max-w-sm mx-auto">
                {hasActiveFilters
                  ? 'Try adjusting your search, status filter, or date range.'
                  : 'New customer leads from your website will show up here.'}
              </p>
            </div>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="inline-flex items-center justify-center min-h-[40px] px-4 rounded-lg bg-ink text-white text-xs font-medium hover:bg-graphite"
              >
                Reset filters
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div
              className={`space-y-3 md:hidden transition-opacity ${
                refreshing ? 'opacity-60' : ''
              }`}
            >
              {items.map((inq) => {
                const waUrl = getCustomerWhatsApp(inq);
                const displayPhone =
                  formatDisplayPhone(inq.phone) || inq.phone;
                const isUpdating = savingStatusId === inq._id;
                const showSubject =
                  inq.subject &&
                  inq.subject.trim().toLowerCase() !==
                    inq.message?.trim().toLowerCase();

                return (
                  <article
                    key={inq._id}
                    className="bg-white border border-line rounded-lg p-4 space-y-3 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                  >
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => openDetails(inq)}
                          className="text-left font-medium text-base text-ink leading-snug truncate block w-full hover:underline"
                        >
                          {inq.name}
                        </button>
                        <div className="flex items-center gap-1 mt-0.5">
                          <a
                            href={`tel:${inq.phone.replace(/\s+/g, '')}`}
                            className="text-xs font-medium text-muted hover:text-ink tabular-nums"
                          >
                            {displayPhone}
                          </a>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy(inq.phone, `m-${inq._id}`, 'Phone')
                            }
                            aria-label={`Copy phone for ${inq.name}`}
                            className="inline-flex h-6 w-6 items-center justify-center rounded text-silver hover:text-ink hover:bg-surface"
                          >
                            {copiedKey === `m-${inq._id}` ? (
                              <Check className="h-3 w-3 text-emerald-600" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                          </button>
                        </div>
                        {inq.company && (
                          <p className="inline-flex items-center gap-1 text-xs text-muted mt-0.5 truncate max-w-full">
                            <Building2 className="h-3 w-3 shrink-0 text-silver" />
                            <span className="truncate">{inq.company}</span>
                          </p>
                        )}
                      </div>

                      {/* Tappable Status Badge Dropdown */}
                      <div className="relative shrink-0 inline-flex items-center">
                        <StatusPill
                          status={inq.status}
                          trailing={
                            isUpdating ? (
                              <Loader2 className="h-3 w-3 animate-spin opacity-80" />
                            ) : (
                              <ChevronDown className="h-3 w-3 opacity-70" />
                            )
                          }
                        />
                        <select
                          aria-label={`Change status for ${inq.name}`}
                          value={inq.status}
                          disabled={isUpdating}
                          onChange={(e) =>
                            handleStatusChange(
                              inq._id,
                              e.target.value as InquiryStatus
                            )
                          }
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-wait"
                        >
                          {INQUIRY_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => openDetails(inq)}
                      className="block w-full text-left rounded-md bg-surface/60 px-3 py-2.5 space-y-0.5 hover:bg-surface transition-colors"
                    >
                      {showSubject && (
                        <p className="text-xs font-medium text-ink truncate">
                          {inq.subject}
                        </p>
                      )}
                      <p className="text-sm text-muted line-clamp-2 leading-snug">
                        {inq.message || 'No message provided.'}
                      </p>
                    </button>

                    <div className="flex items-center justify-between gap-2 text-[11px] text-muted">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="font-medium">
                          {formatRelativeDate(inq.createdAt)}
                        </span>
                        <span className="text-silver">•</span>
                        <span className="uppercase tracking-[0.06em] truncate">
                          {inq.source}
                        </span>
                      </div>
                      {inq.adminNotes?.trim() && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-ink bg-surface px-2 py-0.5 rounded-full shrink-0">
                          <StickyNote className="h-3 w-3 text-muted" />
                          Note
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-2.5 border-t border-line">
                      <a
                        href={`tel:${inq.phone.replace(/\s+/g, '')}`}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[42px] rounded-lg border border-line text-xs font-medium text-ink hover:border-ink"
                      >
                        <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                        Call
                      </a>
                      {waUrl ? (
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 min-h-[42px] rounded-lg bg-ink text-white text-xs font-medium hover:bg-graphite"
                        >
                          <MessageCircle
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          WhatsApp
                        </a>
                      ) : (
                        <span className="inline-flex items-center justify-center min-h-[42px] rounded-lg border border-line text-xs text-silver">
                          No WA
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => openDetails(inq)}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[42px] rounded-lg border border-ink/20 bg-surface/40 text-xs font-medium text-ink hover:border-ink"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        Details
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Desktop Table */}
            <div
              className={`hidden md:block bg-white border border-line rounded-lg overflow-x-auto transition-opacity ${
                refreshing ? 'opacity-60' : ''
              }`}
            >
              <table className="w-full text-sm text-left table-auto">
                <thead className="bg-surface/70 border-b border-line text-[11px] uppercase tracking-[0.1em] text-muted">
                  <tr>
                    <th className="px-4 py-3 font-medium">Customer</th>
                    <th className="px-4 py-3 font-medium">Contact</th>
                    <th className="px-4 py-3 font-medium">Message</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium whitespace-nowrap">
                      Received
                    </th>
                    <th className="px-4 py-3 font-medium text-right whitespace-nowrap">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {items.map((inq) => {
                    const waUrl = getCustomerWhatsApp(inq);
                    const displayPhone =
                      formatDisplayPhone(inq.phone) || inq.phone;
                    const isUpdating = savingStatusId === inq._id;

                    return (
                      <tr
                        key={inq._id}
                        className="group hover:bg-surface/50 transition-colors"
                      >
                        <td className="px-4 py-3.5 max-w-[180px]">
                          <button
                            type="button"
                            onClick={() => openDetails(inq)}
                            className="text-left font-medium text-ink truncate block max-w-full hover:underline"
                          >
                            {inq.name}
                          </button>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            {inq.company && (
                              <p className="text-xs text-muted truncate">
                                {inq.company}
                              </p>
                            )}
                            {inq.adminNotes?.trim() && (
                              <span
                                title="Has internal note"
                                className="inline-flex items-center gap-0.5 text-[10px] font-medium text-muted bg-surface px-1.5 py-0.5 rounded shrink-0"
                              >
                                <StickyNote className="h-2.5 w-2.5" />
                                Note
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <div className="flex items-center gap-1">
                            <a
                              href={`tel:${inq.phone.replace(/\s+/g, '')}`}
                              className="text-xs font-medium text-ink hover:underline tabular-nums"
                            >
                              {displayPhone}
                            </a>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopy(inq.phone, `d-${inq._id}`, 'Phone')
                              }
                              title="Copy phone number"
                              aria-label={`Copy phone for ${inq.name}`}
                              className="inline-flex h-6 w-6 items-center justify-center rounded text-silver opacity-70 group-hover:opacity-100 hover:text-ink hover:bg-surface"
                            >
                              {copiedKey === `d-${inq._id}` ? (
                                <Check className="h-3 w-3 text-emerald-600" />
                              ) : (
                                <Copy className="h-3 w-3" />
                              )}
                            </button>
                          </div>
                          {inq.email && (
                            <a
                              href={`mailto:${inq.email}`}
                              className="block text-xs text-muted truncate max-w-[180px] hover:text-ink hover:underline"
                            >
                              {inq.email}
                            </a>
                          )}
                        </td>
                        <td className="px-4 py-3.5 max-w-[260px]">
                          <button
                            type="button"
                            onClick={() => openDetails(inq)}
                            className="text-left block w-full"
                          >
                            {inq.subject && (
                              <p className="font-medium text-ink truncate text-xs">
                                {inq.subject}
                              </p>
                            )}
                            <p className="text-xs text-muted truncate mt-0.5">
                              {inq.message || 'No message provided.'}
                            </p>
                          </button>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <div className="relative inline-flex items-center">
                            <span
                              className={`h-1.5 w-1.5 rounded-full absolute left-2.5 pointer-events-none ${
                                STATUS_STYLES[inq.status]?.dot || 'bg-silver'
                              }`}
                              aria-hidden="true"
                            />
                            <select
                              aria-label={`Change status for ${inq.name}`}
                              value={inq.status}
                              disabled={isUpdating}
                              onChange={(e) =>
                                handleStatusChange(
                                  inq._id,
                                  e.target.value as InquiryStatus
                                )
                              }
                              className="appearance-none min-h-[34px] pl-6 pr-7 rounded-full border border-line bg-white text-xs font-medium text-ink hover:border-ink/50 focus:border-ink focus:outline-none disabled:opacity-60 cursor-pointer"
                            >
                              {INQUIRY_STATUSES.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                            {isUpdating ? (
                              <Loader2 className="h-3 w-3 animate-spin text-muted absolute right-2.5 pointer-events-none" />
                            ) : (
                              <ChevronDown className="h-3 w-3 text-muted absolute right-2.5 pointer-events-none" />
                            )}
                          </div>
                        </td>
                        <td
                          className="px-4 py-3.5 text-xs text-muted whitespace-nowrap"
                          title={formatDateTime(inq.createdAt)}
                        >
                          <p className="font-medium text-ink">
                            {formatRelativeDate(inq.createdAt)}
                          </p>
                          <p className="text-[11px] text-silver uppercase tracking-[0.06em]">
                            {inq.source}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <a
                              href={`tel:${inq.phone.replace(/\s+/g, '')}`}
                              title={`Call ${inq.name}`}
                              aria-label={`Call ${inq.name}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-line text-ink hover:border-ink"
                            >
                              <Phone className="h-3.5 w-3.5" />
                            </a>
                            {waUrl && (
                              <a
                                href={waUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                title={`WhatsApp ${inq.name}`}
                                aria-label={`WhatsApp ${inq.name}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-ink text-white hover:bg-graphite"
                              >
                                <MessageCircle className="h-3.5 w-3.5" />
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => openDetails(inq)}
                              title="View details"
                              aria-label={`Inspect inquiry from ${inq.name}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-line text-ink hover:border-ink"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(inq)}
                              title="Delete inquiry"
                              aria-label={`Delete inquiry from ${inq.name}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-line text-muted hover:text-red-600 hover:border-red-300 hover:bg-red-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between gap-4 pt-1">
              <p className="text-xs text-muted tabular-nums">
                Showing <span className="font-medium text-ink">{startEntry}</span>
                –<span className="font-medium text-ink">{endEntry}</span> of{' '}
                <span className="font-medium text-ink">{total}</span>
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 min-h-[38px] px-3 rounded-lg border border-line bg-white text-xs font-medium text-ink hover:border-ink disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Prev
                </button>
                <span className="text-xs text-muted px-1 tabular-nums">
                  {page} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 min-h-[38px] px-3 rounded-lg border border-line bg-white text-xs font-medium text-ink hover:border-ink disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Inquiry Details Sheet / Modal */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="inquiry-detail-title"
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[1px] p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl max-h-[92vh] overflow-y-auto bg-white rounded-t-2xl sm:rounded-xl border border-line shadow-xl flex flex-col"
          >
            <div className="sticky top-0 z-10 bg-white flex items-start justify-between gap-3 px-5 py-4 border-b border-line">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2
                    id="inquiry-detail-title"
                    className="font-display text-xl font-medium text-ink truncate"
                  >
                    {selected.name}
                  </h2>
                  <StatusPill status={selected.status} />
                </div>
                <p className="text-xs text-muted mt-0.5">
                  {formatRelativeDate(selected.createdAt)} •{' '}
                  {formatDateTime(selected.createdAt)}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {items.length > 1 && (
                  <>
                    <button
                      type="button"
                      disabled={selectedIndex <= 0}
                      onClick={() => goToAdjacent(-1)}
                      aria-label="Previous inquiry"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink hover:border-ink disabled:opacity-35"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={
                        selectedIndex === -1 || selectedIndex >= items.length - 1
                      }
                      onClick={() => goToAdjacent(1)}
                      aria-label="Next inquiry"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink hover:border-ink disabled:opacity-35"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink hover:border-ink ml-1"
                  aria-label="Close inquiry details"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-surface/60 border border-line rounded-lg p-4 text-sm">
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-muted">
                    Phone
                  </p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <a
                      href={`tel:${selected.phone.replace(/\s+/g, '')}`}
                      className="font-medium text-ink hover:underline tabular-nums"
                    >
                      {formatDisplayPhone(selected.phone) || selected.phone}
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(selected.phone, 'modal-phone', 'Phone')
                      }
                      aria-label="Copy phone number"
                      className="inline-flex h-6 w-6 items-center justify-center rounded text-muted hover:text-ink hover:bg-white"
                    >
                      {copiedKey === 'modal-phone' ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-muted">
                    Email
                  </p>
                  {selected.email ? (
                    <a
                      href={`mailto:${selected.email}`}
                      className="inline-flex items-center gap-1 font-medium text-ink break-all hover:underline mt-0.5"
                    >
                      <Mail className="h-3.5 w-3.5 text-muted shrink-0" />
                      {selected.email}
                    </a>
                  ) : (
                    <p className="text-muted mt-0.5">—</p>
                  )}
                </div>

                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-muted">
                    Company
                  </p>
                  <p className="font-medium text-ink mt-0.5">
                    {selected.company || '—'}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-muted">
                    Source
                  </p>
                  <p className="font-medium text-ink uppercase text-xs tracking-[0.06em] mt-1">
                    {selected.source}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted">
                  Inquiry Message
                </p>
                <div className="rounded-lg border border-line bg-white p-4 space-y-1.5">
                  {selected.subject && (
                    <p className="text-sm font-medium text-ink">
                      {selected.subject}
                    </p>
                  )}
                  <p className="text-sm leading-relaxed text-muted whitespace-pre-line">
                    {selected.message || 'No message provided.'}
                  </p>
                </div>
              </div>

              <div className="space-y-2 border-t border-line pt-4">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted">
                    Update Status
                  </p>
                  {savingStatusId === selected._id && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-muted">
                      <Loader2 className="h-3 w-3 animate-spin" />
                      Saving...
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {INQUIRY_STATUSES.map((s) => {
                    const active = selected.status === s;
                    return (
                      <button
                        key={s}
                        type="button"
                        disabled={savingStatusId === selected._id}
                        aria-pressed={active}
                        onClick={() => {
                          if (!active) handleStatusChange(selected._id, s);
                        }}
                        className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-full border text-xs font-medium transition-colors cursor-pointer disabled:opacity-60 ${
                          active
                            ? 'bg-ink text-white border-ink'
                            : 'bg-white text-ink border-line hover:border-ink/60'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            active
                              ? STATUS_STYLES[s].activeDot
                              : STATUS_STYLES[s].dot
                          }`}
                          aria-hidden="true"
                        />
                        {s}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="admin-notes-input"
                    className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted"
                  >
                    Internal Admin Notes
                  </label>
                  {notesChanged && (
                    <span className="text-[11px] font-medium text-amber-700">
                      Unsaved changes
                    </span>
                  )}
                </div>
                <textarea
                  id="admin-notes-input"
                  rows={3}
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Write call outcomes, quoted price, or follow-up reminders..."
                  className="w-full p-3 rounded-lg border border-line text-sm text-ink placeholder:text-muted/70 focus:border-ink focus:outline-none"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={savingNotes || !notesChanged}
                    onClick={handleSaveNotes}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 rounded-lg bg-ink text-white text-xs font-medium hover:bg-graphite disabled:opacity-40"
                  >
                    {savingNotes && (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    )}
                    {savingNotes ? 'Saving...' : 'Save Notes'}
                  </button>
                  {notesChanged && !savingNotes && (
                    <button
                      type="button"
                      onClick={() => setAdminNotes(selected.adminNotes || '')}
                      className="min-h-[40px] px-3 text-xs font-medium text-muted hover:text-ink"
                    >
                      Discard
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 bg-white px-5 py-4 border-t border-line flex flex-col sm:flex-row gap-2">
              <a
                href={`tel:${selected.phone.replace(/\s+/g, '')}`}
                className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-lg border border-ink text-ink text-xs font-medium hover:bg-surface"
              >
                <Phone className="h-4 w-4 shrink-0" />
                Call Customer
              </a>
              {getCustomerWhatsApp(selected) && (
                <a
                  href={getCustomerWhatsApp(selected)!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-lg bg-ink text-white text-xs font-medium hover:bg-graphite"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" />
                  WhatsApp Follow-Up
                </a>
              )}
              <button
                type="button"
                onClick={() => setDeleteTarget(selected)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-lg border border-line text-red-600 text-xs font-medium hover:border-red-300 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4 shrink-0" />
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-inquiry-title"
          onClick={() => !deleting && setDeleteTarget(null)}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 backdrop-blur-[1px] p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-white rounded-xl border border-line shadow-xl p-6 space-y-5"
          >
            <div className="space-y-1.5">
              <h2
                id="delete-inquiry-title"
                className="font-display text-lg font-medium text-ink"
              >
                Delete inquiry?
              </h2>
              <p className="text-sm text-muted leading-relaxed">
                This will permanently remove the inquiry from{' '}
                <span className="font-medium text-ink">{deleteTarget.name}</span>
                . This action cannot be undone.
              </p>
            </div>
            <div className="flex gap-2.5">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="flex-1 min-h-[42px] rounded-lg border border-line text-xs font-medium text-ink hover:border-ink disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[42px] rounded-lg bg-red-600 text-white text-xs font-medium hover:bg-red-700 disabled:opacity-60"
              >
                {deleting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-[70] inline-flex items-center gap-2 px-4 py-2.5 rounded-full shadow-lg text-xs font-medium whitespace-nowrap ${
            toast.tone === 'error'
              ? 'bg-red-600 text-white'
              : 'bg-ink text-white'
          }`}
        >
          {toast.tone === 'error' ? (
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
          )}
          {toast.message}
        </div>
      )}
    </AdminShell>
  );
}
