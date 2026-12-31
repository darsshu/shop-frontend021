'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Phone,
  MessageCircle,
  Trash2,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { StatusBadge } from '@/components/admin/StatusBadge';
import { apiRequest, ApiError } from '@/lib/client-api';
import { buildAdminFollowUpWhatsAppUrl, formatDate, formatDateTime } from '@/lib/utils';
import { INQUIRY_STATUSES, type InquiryCounts, type InquiryRecord, type InquiryStatus } from '@/types';

export default function AdminInquiriesPage() {
  const [items, setItems] = useState<InquiryRecord[]>([]);
  const [counts, setCounts] = useState<InquiryCounts | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selected, setSelected] = useState<InquiryRecord | null>(null);
  const [savingStatus, setSavingStatus] = useState(false);
  const [adminNotes, setAdminNotes] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchInquiries = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: '10',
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

      setItems(res.data.items);
      if (res.data.counts) setCounts(res.data.counts);
      setTotalPages(res.data.pagination.totalPages);
      setTotal(res.data.pagination.total);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to load inquiries.');
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, fromDate, toDate]);

  useEffect(() => {
    fetchInquiries();
  }, [fetchInquiries]);

  const openDetails = (inq: InquiryRecord) => {
    setSelected(inq);
    setAdminNotes(inq.adminNotes || '');
  };

  const handleUpdate = async (id: string, patch: { status?: InquiryStatus; adminNotes?: string }) => {
    setSavingStatus(true);
    try {
      const res = await apiRequest<{ success: boolean; data: InquiryRecord }>(
        `/admin/inquiries/${id}`,
        { method: 'PATCH', body: patch }
      );
      setItems((prev) => prev.map((item) => (item._id === id ? res.data : item)));
      if (selected?._id === id) setSelected(res.data);
      fetchInquiries();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to update inquiry.');
    } finally {
      setSavingStatus(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await apiRequest(`/admin/inquiries/${deleteId}`, { method: 'DELETE' });
      setDeleteId(null);
      if (selected?._id === deleteId) setSelected(null);
      fetchInquiries();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to delete inquiry.');
    } finally {
      setDeleting(false);
    }
  };

  const getCustomerWhatsApp = (inq: InquiryRecord) =>
    buildAdminFollowUpWhatsAppUrl({
      customerPhone: inq.phone,
      customerName: inq.name,
      productName: inq.productName,
    });

  return (
    <AdminShell>
      <div className="space-y-6 max-w-6xl">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 border-b border-line pb-5">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
              Leads &amp; Requests
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-medium text-ink">
              Inquiries ({total})
            </h1>
          </div>
        </div>

        {/* Status Summary Strip */}
        {counts && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-px bg-line border border-line">
            {(
              [
                ['Total', counts.Total],
                ['New', counts.New],
                ['Contacted', counts.Contacted],
                ['In Progress', counts['In Progress']],
                ['Converted', counts.Converted],
                ['Rejected', counts.Rejected],
              ] as const
            ).map(([label, value]) => (
              <div key={label} className="bg-white px-4 py-3.5 space-y-1">
                <p className="text-[11px] uppercase tracking-[0.12em] text-muted">{label}</p>
                <p className="font-display text-2xl font-medium text-ink tabular-nums">{value}</p>
              </div>
            ))}
          </div>
        )}

        {/* Filters */}
        <div className="bg-white border border-line p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
          <div className="relative sm:col-span-2 lg:col-span-4">
            <Search
              className="h-4 w-4 text-silver absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              autoComplete="off"
              value={search}
              onChange={(e) => {
                setPage(1);
                setSearch(e.target.value);
              }}
              placeholder="Search name, phone, email..."
              className="w-full min-h-[48px] pl-10 pr-3 border border-line text-sm text-ink focus:border-ink focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => {
              setPage(1);
              setStatusFilter(e.target.value);
            }}
            className="sm:col-span-2 lg:col-span-2 min-h-[48px] px-3 border border-line bg-white text-sm text-ink focus:border-ink focus:outline-none"
          >
            <option value="">All Statuses</option>
            {INQUIRY_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <input
            type="date"
            aria-label="From date"
            value={fromDate}
            onChange={(e) => {
              setPage(1);
              setFromDate(e.target.value);
            }}
            className="lg:col-span-3 min-h-[48px] px-3 border border-line bg-white text-sm text-ink focus:border-ink focus:outline-none"
          />

          <input
            type="date"
            aria-label="To date"
            value={toDate}
            onChange={(e) => {
              setPage(1);
              setToDate(e.target.value);
            }}
            className="lg:col-span-3 min-h-[48px] px-3 border border-line bg-white text-sm text-ink focus:border-ink focus:outline-none"
          />
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 border border-red-300 bg-red-50 text-red-700 px-4 py-3 text-sm"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="flex items-center gap-3 py-12 text-sm text-muted">
            <Loader2 className="h-5 w-5 animate-spin text-ink" />
            Loading inquiries...
          </div>
        ) : items.length === 0 ? (
          <div className="bg-white border border-line p-8 text-center text-sm text-muted">
            No inquiries match your filters.
          </div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="space-y-3 md:hidden">
              {items.map((inq) => {
                const waUrl = getCustomerWhatsApp(inq);
                return (
                  <article key={inq._id} className="bg-white border border-line p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h2 className="font-medium text-base text-ink truncate">{inq.name}</h2>
                        <p className="text-xs text-muted">{inq.phone}</p>
                        {inq.company && (
                          <p className="text-xs text-muted truncate">{inq.company}</p>
                        )}
                      </div>
                      <StatusBadge status={inq.status} />
                    </div>

                    <p className="text-sm text-muted line-clamp-2">{inq.message}</p>
                    <p className="text-[11px] uppercase tracking-[0.12em] text-silver">
                      {formatDate(inq.createdAt)} • {inq.source}
                    </p>

                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-line">
                      <a
                        href={`tel:${inq.phone.replace(/\s+/g, '')}`}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[44px] border border-line text-xs font-medium text-ink"
                      >
                        <Phone className="h-3.5 w-3.5" />
                        Call
                      </a>
                      {waUrl ? (
                        <a
                          href={waUrl}
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] bg-ink text-white text-xs font-medium"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          WA
                        </a>
                      ) : (
                        <span className="inline-flex items-center justify-center min-h-[44px] border border-line text-xs text-silver">
                          No WA
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => openDetails(inq)}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[44px] border border-ink text-xs font-medium text-ink"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block bg-white border border-line overflow-x-auto">
              <table className="w-full text-sm text-left table-auto">
                <thead className="bg-surface border-b border-line text-[11px] uppercase tracking-[0.12em] text-muted">
                  <tr>
                    <th className="px-3 py-3 font-medium">Customer</th>
                    <th className="px-3 py-3 font-medium">Contact</th>
                    <th className="px-3 py-3 font-medium">Message</th>
                    <th className="px-3 py-3 font-medium">Status</th>
                    <th className="px-3 py-3 font-medium whitespace-nowrap">Date</th>
                    <th className="px-3 py-3 font-medium text-right whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {items.map((inq) => {
                    const waUrl = getCustomerWhatsApp(inq);
                    return (
                      <tr key={inq._id} className="hover:bg-surface/60">
                        <td className="px-3 py-3 max-w-[140px]">
                          <p className="font-medium text-ink truncate">{inq.name}</p>
                          {inq.company && (
                            <p className="text-xs text-muted truncate">{inq.company}</p>
                          )}
                        </td>
                        <td className="px-3 py-3 text-muted whitespace-nowrap">
                          <p className="text-xs sm:text-sm">{inq.phone}</p>
                          {inq.email && (
                            <p className="text-xs truncate max-w-[150px]">{inq.email}</p>
                          )}
                        </td>
                        <td className="px-3 py-3 text-muted max-w-[200px]">
                          <p className="font-medium text-ink truncate text-xs sm:text-sm">
                            {inq.subject}
                          </p>
                          <p className="text-xs truncate">{inq.message}</p>
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          <select
                            aria-label={`Change status for ${inq.name}`}
                            value={inq.status}
                            onChange={(e) =>
                              handleUpdate(inq._id, {
                                status: e.target.value as InquiryStatus,
                              })
                            }
                            className="min-h-[38px] px-2 border border-line bg-white text-xs text-ink focus:border-ink focus:outline-none"
                          >
                            {INQUIRY_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-3 py-3 text-xs text-muted whitespace-nowrap">
                          {formatDate(inq.createdAt)}
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1">
                            <a
                              href={`tel:${inq.phone.replace(/\s+/g, '')}`}
                              aria-label={`Call ${inq.name}`}
                              className="inline-flex h-9 w-9 items-center justify-center border border-line hover:border-ink text-ink"
                            >
                              <Phone className="h-3.5 w-3.5" />
                            </a>
                            {waUrl && (
                              <a
                                href={waUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`WhatsApp ${inq.name}`}
                                className="inline-flex h-9 w-9 items-center justify-center bg-ink text-white hover:bg-graphite"
                              >
                                <MessageCircle className="h-3.5 w-3.5" />
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => openDetails(inq)}
                              aria-label={`Inspect inquiry from ${inq.name}`}
                              className="inline-flex h-9 w-9 items-center justify-center border border-line hover:border-ink text-ink"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteId(inq._id)}
                              aria-label={`Delete inquiry from ${inq.name}`}
                              className="inline-flex h-9 w-9 items-center justify-center border border-line hover:border-ink text-ink"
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
            <div className="flex items-center justify-between gap-4 pt-2">
              <p className="text-xs text-muted">
                Page {page} of {totalPages}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 min-h-[44px] px-4 border border-line bg-white text-xs font-medium disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Prev
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 min-h-[44px] px-4 border border-line bg-white text-xs font-medium disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Inquiry Details Drawer/Modal */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 p-0 sm:p-4"
        >
          <div className="w-full max-w-xl max-h-[92vh] overflow-y-auto bg-white border border-ink p-5 sm:p-7 space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
              <div>
                <h2 className="font-display text-xl font-medium text-ink">{selected.name}</h2>
                <p className="text-xs text-muted mt-0.5">{formatDateTime(selected.createdAt)}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="inline-flex h-10 w-10 items-center justify-center border border-line text-ink"
                aria-label="Close inquiry details"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-[11px] uppercase tracking-[0.14em] text-muted">Phone</dt>
                <dd className="font-medium text-ink">{selected.phone}</dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.14em] text-muted">Email</dt>
                <dd className="font-medium text-ink break-all">{selected.email || '—'}</dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.14em] text-muted">Company</dt>
                <dd className="font-medium text-ink">{selected.company || '—'}</dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.14em] text-muted">Source</dt>
                <dd className="font-medium text-ink uppercase text-xs">{selected.source}</dd>
              </div>
            </dl>

            <div className="space-y-1.5 border-t border-line pt-4">
              <p className="text-[11px] uppercase tracking-[0.14em] text-muted">Subject</p>
              <p className="text-sm font-medium text-ink">{selected.subject}</p>
            </div>

            <div className="space-y-1.5">
              <p className="text-[11px] uppercase tracking-[0.14em] text-muted">Message</p>
              <p className="text-sm leading-relaxed text-ink bg-surface border border-line p-4 whitespace-pre-line">
                {selected.message || 'No message provided.'}
              </p>
            </div>

            <div className="space-y-2 border-t border-line pt-4">
              <label className="block text-[11px] font-medium uppercase tracking-[0.14em] text-ink">
                Status
              </label>
              <select
                value={selected.status}
                onChange={(e) =>
                  handleUpdate(selected._id, { status: e.target.value as InquiryStatus })
                }
                disabled={savingStatus}
                className="w-full min-h-[48px] px-3 border border-line bg-white text-sm text-ink"
              >
                {INQUIRY_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-[11px] font-medium uppercase tracking-[0.14em] text-ink">
                Internal Admin Notes
              </label>
              <textarea
                rows={3}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Add follow-up notes..."
                className="w-full p-3 border border-line text-sm text-ink focus:border-ink focus:outline-none"
              />
              <button
                type="button"
                disabled={savingStatus}
                onClick={() => handleUpdate(selected._id, { adminNotes })}
                className="min-h-[44px] px-5 bg-ink text-white text-xs font-medium uppercase tracking-[0.14em]"
              >
                {savingStatus ? 'Saving...' : 'Save Notes'}
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 pt-3 border-t border-line">
              <a
                href={`tel:${selected.phone.replace(/\s+/g, '')}`}
                className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 min-h-[48px] px-4 border border-ink text-ink text-xs font-medium uppercase tracking-[0.14em]"
              >
                <Phone className="h-4 w-4 shrink-0" />
                Call Customer
              </a>
              {getCustomerWhatsApp(selected) && (
                <a
                  href={getCustomerWhatsApp(selected)!}
                  rel="noopener noreferrer"
                  className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 min-h-[48px] px-4 bg-ink text-white text-xs font-medium uppercase tracking-[0.14em]"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" />
                  WhatsApp Follow-Up
                </a>
              )}
              <button
                type="button"
                onClick={() => setDeleteId(selected._id)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[48px] px-4 border border-line text-ink text-xs font-medium uppercase tracking-[0.14em] hover:border-ink"
              >
                <Trash2 className="h-4 w-4 shrink-0" />
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteId && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4"
        >
          <div className="w-full max-w-sm bg-white border border-ink p-6 space-y-5">
            <h2 className="font-display text-lg font-medium text-ink">Delete Inquiry?</h2>
            <p className="text-sm text-muted">
              This will permanently remove the customer inquiry from MongoDB.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setDeleteId(null)}
                className="flex-1 min-h-[48px] border border-line text-xs font-medium uppercase tracking-[0.14em]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="flex-1 min-h-[48px] bg-ink text-white text-xs font-medium uppercase tracking-[0.14em] disabled:opacity-60"
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
