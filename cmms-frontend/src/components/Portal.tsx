"use client";

import React, { useEffect, useState } from "react";
import { Plus, FileCheck2, Clock, CheckCircle2, XCircle, ChevronRight } from "lucide-react";
import { apiRequest } from "../utils/api";

interface PortalProps {
  organizationId: number;
  user: any;
}

export default function Portal({ organizationId, user }: PortalProps) {
  const [requests, setRequests] = useState<any[]>([]);
  const [assets, setAssets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const isManager = user.role === "MAINTENANCE_MANAGER" || user.role === "SUPER_ADMIN";

  // Form State
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assetId, setAssetId] = useState("");
  const [priority, setPriority] = useState("MEDIUM");

  useEffect(() => {
    loadRequests();
    loadAssets();
  }, [organizationId]);

  const loadRequests = async () => {
    try {
      setLoading(true);
      let data;
      if (isManager) {
        data = await apiRequest(`/api/requests?organizationId=${organizationId}`);
      } else {
        // Requesters only see their own
        data = await apiRequest(`/api/requests/requester/${user.id || 5}`);
      }
      setRequests(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadAssets = async () => {
    try {
      const data = await apiRequest(`/api/assets?organizationId=${organizationId}`);
      setAssets(data.filter((a: any) => a.status !== "DECOMMISSIONED"));
    } catch (err) { console.error(err); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        title,
        description,
        priority,
        asset: assetId ? { id: parseInt(assetId) } : null
      };
      await apiRequest(`/api/requests?organizationId=${organizationId}&username=${user.username}`, {
        method: "POST",
        body: JSON.stringify(payload)
      });
      setShowForm(false);
      setTitle(""); setDescription(""); setAssetId(""); setPriority("MEDIUM");
      loadRequests();
    } catch (err) {
      alert("Failed to submit request.");
    }
  };

  const handleApprove = async (id: number) => {
    try {
      await apiRequest(`/api/requests/${id}/approve?username=${user.username}`, { method: "POST" });
      alert("Request approved — work order generated!");
      loadRequests();
    } catch (err) {
      alert("Failed to approve request.");
    }
  };

  const handleReject = async (id: number) => {
    if (!confirm("Reject this maintenance request?")) return;
    try {
      await apiRequest(`/api/requests/${id}/reject`, { method: "POST" });
      loadRequests();
    } catch (err) {
      alert("Failed to reject request.");
    }
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case "PENDING": return { icon: Clock, cls: "bg-amber-500/10 text-amber-500 border-amber-500/20" };
      case "APPROVED": return { icon: CheckCircle2, cls: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" };
      case "REJECTED": return { icon: XCircle, cls: "bg-destructive/10 text-destructive border-destructive/20" };
      default: return { icon: Clock, cls: "bg-muted text-muted-foreground border-border" };
    }
  };

  const getPriorityStyle = (p: string) => {
    switch (p) {
      case "CRITICAL": return "bg-red-500/10 text-red-500";
      case "HIGH": return "bg-orange-500/10 text-orange-500";
      case "MEDIUM": return "bg-yellow-500/10 text-yellow-500";
      default: return "bg-sky-500/10 text-sky-500";
    }
  };

  const pending = requests.filter(r => r.status === "PENDING").length;
  const approved = requests.filter(r => r.status === "APPROVED").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            {isManager ? "Maintenance Request Portal" : "Submit Maintenance Request"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isManager ? "Review, approve, or reject maintenance tickets from operators." : "Report equipment issues and track their resolution."}
          </p>
        </div>
        <button onClick={() => setShowForm(true)} className="py-2 px-4 bg-primary text-white text-sm font-semibold rounded-lg shadow flex items-center gap-2 hover:bg-primary/95 transition cursor-pointer">
          <Plus size={16} /> New Request
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl glass-card flex items-center gap-3">
          <FileCheck2 size={20} className="text-primary" />
          <div><p className="text-xs text-muted-foreground uppercase font-semibold">Total Requests</p><p className="text-xl font-bold text-foreground">{requests.length}</p></div>
        </div>
        <div className="p-4 rounded-xl glass-card flex items-center gap-3">
          <Clock size={20} className="text-amber-500" />
          <div><p className="text-xs text-muted-foreground uppercase font-semibold">Pending Review</p><p className="text-xl font-bold text-foreground">{pending}</p></div>
        </div>
        <div className="p-4 rounded-xl glass-card flex items-center gap-3">
          <CheckCircle2 size={20} className="text-emerald-500" />
          <div><p className="text-xs text-muted-foreground uppercase font-semibold">Approved</p><p className="text-xl font-bold text-foreground">{approved}</p></div>
        </div>
      </div>

      {/* Requests List */}
      {loading ? (
        <div className="h-40 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : (
        <div className="space-y-3">
          {requests.length === 0 ? (
            <div className="p-10 text-center text-muted-foreground text-sm rounded-xl glass-card border border-dashed border-border">
              No maintenance requests found. Click "New Request" to submit one.
            </div>
          ) : (
            requests.map(req => {
              const { icon: StatusIcon, cls } = getStatusConfig(req.status);
              return (
                <div key={req.id} className="p-4 rounded-xl glass-card border border-border hover:border-primary/40 transition-all">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="text-xs font-mono text-primary font-bold">{req.requestNumber}</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase border ${cls}`}>
                          <StatusIcon className="inline mr-1" size={10} />{req.status}
                        </span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${getPriorityStyle(req.priority)}`}>
                          {req.priority}
                        </span>
                      </div>
                      <h3 className="font-bold text-sm text-foreground">{req.title}</h3>
                      <p className="text-xs text-muted-foreground line-clamp-2">{req.description}</p>
                      <div className="flex items-center gap-4 text-[10px] text-muted-foreground">
                        {req.asset && <span>🔧 {req.asset.name}</span>}
                        <span>👤 {req.requester.fullName}</span>
                        <span>📅 {new Date(req.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    {/* Manager Actions */}
                    {isManager && req.status === "PENDING" && (
                      <div className="flex flex-col gap-2 shrink-0">
                        <button onClick={() => handleApprove(req.id)}
                          className="py-1 px-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-semibold rounded-lg hover:bg-emerald-500 hover:text-white transition cursor-pointer border border-emerald-500/20">
                          ✓ Approve
                        </button>
                        <button onClick={() => handleReject(req.id)}
                          className="py-1 px-3 bg-destructive/10 text-destructive text-xs font-semibold rounded-lg hover:bg-destructive hover:text-white transition cursor-pointer border border-destructive/20">
                          ✗ Reject
                        </button>
                      </div>
                    )}
                    {req.status === "APPROVED" && (
                      <div className="shrink-0 p-2 bg-emerald-500/10 rounded-xl text-emerald-500 text-[10px] font-bold text-center">
                        <CheckCircle2 size={16} className="mx-auto mb-1" />
                        WO Generated
                      </div>
                    )}
                  </div>

                  {/* Progress Timeline */}
                  <div className="flex items-center gap-1 mt-3 pt-3 border-t border-border/50">
                    {["Submitted", "Under Review", "Decision", "Work Order"].map((step, idx) => {
                      const stepReached = (req.status === "PENDING" && idx <= 1) ||
                                          (req.status === "APPROVED" && idx <= 3) ||
                                          (req.status === "REJECTED" && idx <= 2);
                      return (
                        <React.Fragment key={step}>
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${stepReached ? "bg-primary text-white" : "bg-secondary text-muted-foreground"}`}>{step}</span>
                          {idx < 3 && <ChevronRight size={10} className="text-muted-foreground/50" />}
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Submit Request Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-card border border-border p-6 rounded-2xl max-w-md w-full space-y-4 max-h-[90vh] overflow-y-auto">
            <div>
              <h3 className="font-bold text-lg text-foreground">Submit Maintenance Request</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Describe the issue and our team will respond promptly.</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-[10px] font-semibold text-muted-foreground mb-1 uppercase">Issue Title</label>
                <input type="text" required value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Hydraulic line leak on Forklift A"
                  className="w-full px-3 py-1.5 border border-border bg-secondary rounded-lg text-foreground text-xs focus:outline-none" />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-muted-foreground mb-1 uppercase">Detailed Description</label>
                <textarea required rows={3} value={description} onChange={e => setDescription(e.target.value)}
                  placeholder="When did you notice this? What happened? Any unusual sounds, smells, or leaks?"
                  className="w-full px-3 py-1.5 border border-border bg-secondary rounded-lg text-foreground text-xs focus:outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-semibold text-muted-foreground mb-1 uppercase">Affected Equipment</label>
                  <select value={assetId} onChange={e => setAssetId(e.target.value)}
                    className="w-full px-3 py-1.5 border border-border bg-secondary rounded-lg text-foreground text-xs focus:outline-none">
                    <option value="">Unknown / Not Listed</option>
                    {assets.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-muted-foreground mb-1 uppercase">Urgency Level</label>
                  <select value={priority} onChange={e => setPriority(e.target.value)}
                    className="w-full px-3 py-1.5 border border-border bg-secondary rounded-lg text-foreground text-xs focus:outline-none">
                    <option value="LOW">Low – Non-urgent</option>
                    <option value="MEDIUM">Medium – Needs attention</option>
                    <option value="HIGH">High – Impacts operations</option>
                    <option value="CRITICAL">Critical – Production halted</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-2 bg-secondary text-foreground text-xs font-semibold rounded-lg cursor-pointer">Cancel</button>
                <button type="submit" className="flex-1 py-2 bg-primary text-white text-xs font-semibold rounded-lg hover:bg-primary/90 cursor-pointer">Submit Request</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
