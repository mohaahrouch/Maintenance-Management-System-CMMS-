"use client";

import React, { useEffect, useState } from "react";
import { Users2, ClipboardList, CheckCircle2, Clock, Activity, Pencil, Check, X } from "lucide-react";
import { apiRequest } from "../utils/api";

interface TechniciansProps {
  organizationId: number;
}

export default function Technicians({ organizationId }: TechniciansProps) {
  const [technicians, setTechnicians] = useState<any[]>([]);
  const [workOrders, setWorkOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editData, setEditData] = useState<any>({});

  useEffect(() => {
    loadData();
  }, [organizationId]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [techs, wos] = await Promise.all([
        apiRequest(`/api/technicians?organizationId=${organizationId}`),
        apiRequest(`/api/work-orders?organizationId=${organizationId}`)
      ]);
      setTechnicians(techs);
      setWorkOrders(wos);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getTechWorkloadStats = (userId: number) => {
    const assigned = workOrders.filter(w => w.technician?.id === userId).length;
    const completed = workOrders.filter(w => w.technician?.id === userId && w.status === "COMPLETED").length;
    const inProgress = workOrders.filter(w => w.technician?.id === userId && w.status === "IN_PROGRESS").length;
    return { assigned, completed, inProgress };
  };

  const handleEdit = (tech: any) => {
    setEditingId(tech.userId);
    setEditData({
      skills: tech.skills || "",
      certifications: tech.certifications || "",
      availabilityStatus: tech.availabilityStatus || "AVAILABLE"
    });
  };

  const handleSave = async (userId: number) => {
    try {
      await apiRequest(`/api/technicians/${userId}`, {
        method: "PUT",
        body: JSON.stringify(editData)
      });
      setEditingId(null);
      loadData();
    } catch (err) {
      alert("Failed to update technician.");
    }
  };

  const getAvailabilityStyle = (status: string) => {
    switch (status) {
      case "AVAILABLE": return "bg-emerald-500/10 text-emerald-500";
      case "BUSY": return "bg-amber-500/10 text-amber-500";
      case "ON_LEAVE": return "bg-slate-500/10 text-slate-500";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Technician Management</h1>
        <p className="text-sm text-muted-foreground">Monitor team availability, skills, certifications, and active workloads.</p>
      </div>

      {loading ? (
        <div className="h-40 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {technicians.length === 0 ? (
            <div className="col-span-2 p-8 text-center text-muted-foreground text-sm rounded-xl glass-card">
              No technicians found in this organization.
            </div>
          ) : (
            technicians.map(tech => {
              const stats = getTechWorkloadStats(tech.userId);
              const isEditing = editingId === tech.userId;
              const workloadPct = stats.assigned > 0 ? Math.min(100, Math.round((stats.inProgress / Math.max(stats.assigned, 1)) * 100)) : 0;

              return (
                <div key={tech.userId} className="p-5 rounded-xl glass-card space-y-4">
                  {/* Header */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-full bg-primary/15 text-primary flex items-center justify-center font-bold text-lg">
                        {tech.fullName.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-sm text-foreground">{tech.fullName}</p>
                        <p className="text-[10px] text-muted-foreground font-mono">{tech.employeeNumber}</p>
                        <p className="text-[10px] text-muted-foreground">{tech.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${getAvailabilityStyle(tech.availabilityStatus)}`}>
                        {tech.availabilityStatus}
                      </span>
                      {!isEditing ? (
                        <button onClick={() => handleEdit(tech)} className="p-1.5 bg-secondary hover:bg-muted rounded-lg text-muted-foreground hover:text-foreground transition cursor-pointer">
                          <Pencil size={13} />
                        </button>
                      ) : (
                        <>
                          <button onClick={() => handleSave(tech.userId)} className="p-1.5 bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500 hover:text-white rounded-lg transition cursor-pointer"><Check size={13} /></button>
                          <button onClick={() => setEditingId(null)} className="p-1.5 bg-secondary text-muted-foreground hover:bg-muted rounded-lg transition cursor-pointer"><X size={13} /></button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Workload Progress Bar */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[10px] text-muted-foreground">
                      <span className="font-semibold uppercase">Current Workload</span>
                      <span>{stats.inProgress} active / {stats.assigned} total</span>
                    </div>
                    <div className="w-full bg-secondary rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all duration-500 ${workloadPct > 75 ? "bg-destructive" : workloadPct > 40 ? "bg-amber-500" : "bg-emerald-500"}`}
                        style={{ width: `${workloadPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Stats Row */}
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="p-2 bg-secondary/50 rounded-lg">
                      <ClipboardList size={14} className="mx-auto text-primary mb-0.5" />
                      <p className="text-sm font-bold text-foreground">{stats.assigned}</p>
                      <p className="text-[9px] text-muted-foreground uppercase">Assigned</p>
                    </div>
                    <div className="p-2 bg-secondary/50 rounded-lg">
                      <Activity size={14} className="mx-auto text-amber-500 mb-0.5" />
                      <p className="text-sm font-bold text-foreground">{stats.inProgress}</p>
                      <p className="text-[9px] text-muted-foreground uppercase">In Progress</p>
                    </div>
                    <div className="p-2 bg-secondary/50 rounded-lg">
                      <CheckCircle2 size={14} className="mx-auto text-emerald-500 mb-0.5" />
                      <p className="text-sm font-bold text-foreground">{stats.completed}</p>
                      <p className="text-[9px] text-muted-foreground uppercase">Completed</p>
                    </div>
                  </div>

                  {/* Skills & Certs */}
                  {isEditing ? (
                    <div className="space-y-2 border-t border-border pt-3">
                      <div>
                        <label className="block text-[9px] font-bold text-muted-foreground uppercase mb-0.5">Availability Status</label>
                        <select value={editData.availabilityStatus} onChange={e => setEditData((p: any) => ({ ...p, availabilityStatus: e.target.value }))}
                          className="w-full px-2 py-1 border border-border bg-secondary text-foreground rounded text-xs focus:outline-none">
                          <option value="AVAILABLE">AVAILABLE</option>
                          <option value="BUSY">BUSY</option>
                          <option value="ON_LEAVE">ON LEAVE</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold text-muted-foreground uppercase mb-0.5">Skills (comma-separated)</label>
                        <input type="text" value={editData.skills} onChange={e => setEditData((p: any) => ({ ...p, skills: e.target.value }))}
                          className="w-full px-2 py-1 border border-border bg-secondary text-foreground rounded text-xs focus:outline-none" />
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold text-muted-foreground uppercase mb-0.5">Certifications (comma-separated)</label>
                        <input type="text" value={editData.certifications} onChange={e => setEditData((p: any) => ({ ...p, certifications: e.target.value }))}
                          className="w-full px-2 py-1 border border-border bg-secondary text-foreground rounded text-xs focus:outline-none" />
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2 border-t border-border pt-3 text-xs">
                      {tech.skills && (
                        <div>
                          <span className="text-[9px] font-bold text-muted-foreground uppercase block mb-1">Skills</span>
                          <div className="flex flex-wrap gap-1">
                            {tech.skills.split(",").map((s: string, i: number) => (
                              <span key={i} className="px-2 py-0.5 bg-primary/10 text-primary rounded-full text-[10px]">{s.trim()}</span>
                            ))}
                          </div>
                        </div>
                      )}
                      {tech.certifications && (
                        <div>
                          <span className="text-[9px] font-bold text-muted-foreground uppercase block mb-1">Certifications</span>
                          <div className="flex flex-wrap gap-1">
                            {tech.certifications.split(",").map((c: string, i: number) => (
                              <span key={i} className="px-2 py-0.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full text-[10px]">{c.trim()}</span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
