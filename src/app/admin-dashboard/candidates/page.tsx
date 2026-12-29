"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, ChevronLeft, ChevronRight, Clock3, Download, Eye, FileText, RefreshCw, Search, Trash2, UsersRound, X, XCircle } from "lucide-react";

type Status = "PENDING" | "APPROVED" | "REJECTED";

type Candidate = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  qualification: string | null;
  profileImage: string | null;
  skills: unknown;
  projects: unknown;
  references: unknown;
  description: string | null;
  resumeViewLink: string | null;
  approvalStatus: Status;
  createdAt: string;
};

const badge: Record<Status, string> = {
  PENDING: "border-amber-200 bg-amber-50 text-amber-700",
  APPROVED: "border-emerald-200 bg-emerald-50 text-emerald-700",
  REJECTED: "border-red-200 bg-red-50 text-red-700",
};

const button =
  "inline-flex h-9 items-center justify-center gap-2 rounded-lg border px-3 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-40";
const plain = `${button} border-slate-200 bg-white text-slate-700 hover:border-blue-200 hover:bg-[#e9f3fe] hover:text-[#0876ed]`;

const asList = <T,>(value: unknown) => (Array.isArray(value) ? (value as T[]) : []);
const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

function Badge({ status }: { status: Status }) {
  return (
    <span className={`rounded-full border px-2.5 py-1 text-xs font-bold ${badge[status]}`}>
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </span>
  );
}

export default function AdminCandidatesPage() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [summary, setSummary] = useState({ PENDING: 0, APPROVED: 0, REJECTED: 0 });
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState("");
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<Candidate | null>(null);

  const [showResume, setShowResume] = useState(false);

  const resumeUrl = selected ? `/api/admin/candidates/${encodeURIComponent(selected.id)}/resume` : "";

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const params = new URLSearchParams({ page: String(page), search: search.trim(), status });
      const response = await fetch(`/api/admin/candidates?${params}`, { cache: "no-store" });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load candidates.");
      }
      // Approving the last row of a filtered page can leave the page empty.
      if (page > 1 && result.data.length === 0) {
        setPage(page - 1);
        return;
      }
      setCandidates(result.data);
      setSummary(result.summary);
      setTotal(result.total);
      setTotalPages(result.totalPages);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load candidates.");
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    const timer = window.setTimeout(load, 300);
    return () => window.clearTimeout(timer);
  }, [load]);

  const updateStatus = async (id: string, next: Status) => {
    try {
      setSavingId(id);
      setError("");
      const response = await fetch("/api/admin/candidates", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: next }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Update failed.");
      }
      setSelected(null);
      await load();
    } catch (err) {
      setSelected(null);
      setError(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setSavingId("");
    }
  };

  const deleteCandidate = async (c: Candidate) => {
    if (!window.confirm(`Delete ${c.fullName}? This cannot be undone.`)) return;

    try {
      setSavingId(c.id);
      setError("");
      const response = await fetch("/api/admin/candidates", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: c.id }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Delete failed.");
      }
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setSavingId("");
    }
  };

  const actions = (c: Candidate) => (
    <>
      <button
        type="button"
        disabled={savingId === c.id || c.approvalStatus === "APPROVED"}
        onClick={() => updateStatus(c.id, "APPROVED")}
        className={`${button} border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700`}
      >
        <CheckCircle2 className="h-4 w-4" />
        Approve
      </button>
      <button
        type="button"
        disabled={savingId === c.id || c.approvalStatus === "REJECTED"}
        onClick={() => updateStatus(c.id, "REJECTED")}
        className={`${button} border-red-200 bg-white text-red-600 hover:bg-red-50`}
      >
        <XCircle className="h-4 w-4" />
        Reject
      </button>
    </>
  );

  const stats = [
    { title: "Total", value: summary.PENDING + summary.APPROVED + summary.REJECTED, Icon: UsersRound },
    { title: "Pending", value: summary.PENDING, Icon: Clock3 },
    { title: "Approved", value: summary.APPROVED, Icon: CheckCircle2 },
    { title: "Rejected", value: summary.REJECTED, Icon: XCircle },
  ];

  return (
    <div className="w-full min-w-0 py-4 px-6">
      {/* HEADER */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#0876ed]">
            Candidate Approval
          </span>
          <h1 className="mt-2 text-2xl font-black tracking-tight text-[#071744] sm:text-3xl lg:text-4xl">
            Candidate Requests
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Review registrations and choose who appears on the website.
          </p>
        </div>
        <button type="button" onClick={load} disabled={loading} className={plain}>
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* STATS */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ title, value, Icon }) => (
          <div key={title} className="flex items-start justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_8px_30px_rgba(7,23,68,0.05)]">
            <div>
              <p className="text-sm font-semibold text-slate-500">{title}</p>
              <p className="mt-2 text-3xl font-black text-[#071744]">{value}</p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-blue-100 bg-[#e9f3fe] text-[#0876ed]">
              <Icon className="h-5 w-5" />
            </div>
          </div>
        ))}
      </div>

      {/* LIST */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_10px_40px_rgba(7,23,68,0.05)]">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:justify-between">
          <div className="relative w-full sm:max-w-xl">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, email, phone, qualification..."
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-[#071744] outline-none focus:border-[#0876ed] focus:ring-4 focus:ring-blue-100"
            />
          </div>
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by status"
            className="h-11 min-w-[160px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-bold text-[#071744]"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>

        {error && (
          <p role="alert" className="m-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
            {error}
          </p>
        )}

        {loading ? (
          <p className="py-16 text-center text-sm text-slate-500">Loading candidates...</p>
        ) : candidates.length === 0 ? (
          <p className="py-16 text-center text-sm text-slate-500">No candidates found.</p>
        ) : (
          candidates.map((c) => (
            <div key={c.id} className="flex flex-col gap-3 border-b border-slate-100 p-4 hover:bg-slate-50/70 lg:flex-row lg:items-center">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-extrabold text-[#071744]">{c.fullName}</p>
                <p className="truncate text-xs text-slate-400">{c.email} · {c.phone}</p>
              </div>
              <p className="text-sm font-semibold text-slate-600 lg:w-40 lg:truncate">{c.qualification || "Not specified"}</p>
              <p className="text-sm text-slate-500 lg:w-28">{formatDate(c.createdAt)}</p>
              <div className="lg:w-24">
                <Badge status={c.approvalStatus} />
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowResume(false);
                    setSelected(c);
                  }}
                  className={plain}
                >
                  <Eye className="h-4 w-4" />
                  View
                </button>
                {actions(c)}
                <button
                  type="button"
                  disabled={savingId === c.id}
                  onClick={() => deleteCandidate(c)}
                  className={`${button} border-red-600 bg-red-600 text-white hover:bg-red-700`}
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </button>
              </div>
            </div>
          ))
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between bg-slate-50/60 p-4 text-sm font-semibold text-slate-500">
            <span>Page {page} of {totalPages} ({total} candidates)</span>
            <div className="flex gap-2">
              <button type="button" aria-label="Previous page" disabled={page <= 1 || loading} onClick={() => setPage(page - 1)} className={plain}>
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button type="button" aria-label="Next page" disabled={page >= totalPages || loading} onClick={() => setPage(page + 1)} className={plain}>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* DETAILS */}
      {selected && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#071744]/45 p-4 backdrop-blur-sm" onClick={() => setSelected(null)}>
          <div className={`flex max-h-[90vh] w-full ${showResume ? "max-w-4xl" : "max-w-2xl"} flex-col overflow-hidden rounded-3xl bg-white shadow-2xl`} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 p-5">
              <div className="flex items-center gap-3">
                {selected.profileImage && (
                  <img src={selected.profileImage} alt={selected.fullName} className="h-14 w-14 rounded-xl object-cover" />
                )}
                <div>
                  <h2 className="text-xl font-black text-[#071744]">{selected.fullName}</h2>
                  <Badge status={selected.approvalStatus} />
                </div>
              </div>
              <button type="button" onClick={() => setSelected(null)} aria-label="Close details" className={plain}>
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 overflow-y-auto p-5 text-sm text-slate-600">
              {[
                ["Email", selected.email],
                ["Phone", selected.phone],
                ["Qualification", selected.qualification || "Not specified"],
                ["Skills", asList<string>(selected.skills).join(", ") || "None"],
                ["Projects", asList<{ description?: string }>(selected.projects).map((p) => p.description).join("\n") || "None"],
                ["About", selected.description || "None"],
                ["References", asList<{ name: string; phone: string }>(selected.references).map((r) => `${r.name}: ${r.phone}`).join("\n") || "None"],
              ].map(([label, value]) => (
                <div key={label}>
                  <p className="text-xs font-extrabold uppercase tracking-wide text-slate-400">{label}</p>
                  <p className="mt-1 whitespace-pre-wrap break-words">{value}</p>
                </div>
              ))}

              {selected.resumeViewLink && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => setShowResume((current) => !current)}
                      aria-expanded={showResume}
                      className={`${button} flex-1 border-[#0876ed] bg-[#0876ed] text-white`}
                    >
                      <FileText className="h-4 w-4" />
                      {showResume ? "Hide resume" : "Show resume"}
                    </button>
                    <a href={`${resumeUrl}?download=true`} className={`${plain} flex-1`}>
                      <Download className="h-4 w-4" />
                      Download
                    </a>
                  </div>

                  {showResume && (
                    <iframe
                      src={resumeUrl}
                      title={`Resume of ${selected.fullName}`}
                      className="mt-4 h-[70vh] w-full rounded-lg border border-slate-200 bg-white"
                    />
                  )}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-100 bg-slate-50/70 p-4">
              {actions(selected)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}