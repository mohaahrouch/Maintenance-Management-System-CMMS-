"use client";

import React, { useEffect, useState } from "react";
import { Plus, Calendar, ShieldCheck, Play, Trash2 } from "lucide-react";
import { apiRequest } from "../utils/api";

interface PreventiveProps {
  organizationId: number;
}

export default function Preventive({ organizationId }: PreventiveProps) {
  const [schedules, setSchedules] = useState<any[]>([]);
  const [assets, setAssets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [assetId, setAssetId] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [recurrenceType, setRecurrenceType] = useState("MONTHLY");
  const [recurrenceInterval, setRecurrenceInterval] = useState(1);
  const [priority, setPriority] = useState("MEDIUM");
  
  // Checklist building
  const [checklist, setChecklist] = useState<string[]>([]);
  const [checkInput, setCheckInput] = useState("");

  useEffect(() => {
    loadSchedules();
    loadAssets();
  }, [organizationId]);

  const loadSchedules = async () => {
    try {
      setLoading(true);
      const data = await apiRequest(`/api/preventive?organizationId=${organizationId}`);
      setSchedules(data);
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
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddCheckItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkInput.trim()) return;
    setChecklist(prev => [...prev, checkInput.trim()]);
    setCheckInput("");
  };

  const handleRemoveCheckItem = (idx: number) => {
    setChecklist(prev => prev.filter((_, i) => i !== idx));
  };

  const handleCreateSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assetId || !name.trim()) return;
    try {
      const payload = {
        asset: { id: parseInt(assetId) },
        name,
        description,
        recurrenceType,
        recurrenceInterval,
        checklist: JSON.stringify(checklist),
        priority,
        active: true
      };
      await apiRequest(`/api/preventive?organizationId=${organizationId}`, {
        method: "POST",
        body: JSON.stringify(payload)
      });
      setShowAddForm(false);
      setName("");
      setDescription("");
      setChecklist([]);
      setAssetId("");
      loadSchedules();
    } catch (err) {
      alert("Failed to create schedule.");
    }
  };

  const handleTriggerManually = async (id: number) => {
    try {
      await apiRequest(`/api/preventive/${id}/trigger`, { method: "POST" });
      alert("Success: Work order generated successfully from schedule!");
      loadSchedules();
    } catch (err) {
      alert("Failed to trigger schedule.");
    }
  };

  const handleDeleteSchedule = async (id: number) => {
    if (!confirm("Are you sure you want to delete this schedule?")) return;
    try {
      await apiRequest(`/api/preventive/${id}`, { method: "DELETE" });
      loadSchedules();
    } catch (err) {
      alert("Failed to delete schedule.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Title Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Preventive Maintenance (PM)</h1>
          <p className="text-sm text-muted-foreground font-medium">Plan periodic operations, verify safety compliance checklists, and automate work orders.</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="py-2 px-4 bg-primary text-white text-sm font-semibold rounded-lg shadow flex items-center gap-2 hover:bg-primary/95 transition cursor-pointer"
        >
          <Plus size={16} /> Plan Schedule
        </button>
      </div>

      {loading ? (
        <div className="h-40 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : (
        /* PM Schedules Table */
        <div className="rounded-xl glass-card overflow-hidden border border-border">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-secondary/40 text-xs font-semibold text-muted-foreground border-b border-border">
                  <th className="p-4">Schedule Template Name</th>
                  <th className="p-4">Equipment</th>
                  <th className="p-4">Recurrence</th>
                  <th className="p-4">Last Generated Date</th>
                  <th className="p-4">Next Execution Due</th>
                  <th className="p-4">Priority</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-xs">
                {schedules.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-muted-foreground">No preventive maintenance schedules set.</td>
                  </tr>
                ) : (
                  schedules.map((schedule) => (
                    <tr key={schedule.id} className="hover:bg-secondary/20 transition-colors">
                      <td className="p-4">
                        <div className="font-bold text-foreground">{schedule.name}</div>
                        <div className="text-[10px] text-muted-foreground line-clamp-1 max-w-xs">{schedule.description}</div>
                      </td>
                      <td className="p-4 text-muted-foreground font-semibold">{schedule.asset.name}</td>
                      <td className="p-4 uppercase text-primary font-bold text-[10px]">
                        Every {schedule.recurrenceInterval} {schedule.recurrenceType.toLowerCase()}
                      </td>
                      <td className="p-4 flex items-center gap-1.5 text-muted-foreground mt-3">
                        <Calendar size={12} /> {schedule.lastRunDate ? new Date(schedule.lastRunDate).toLocaleDateString() : "Never"}
                      </td>
                      <td className="p-4 text-foreground font-semibold">
                        {new Date(schedule.nextDueDate).toLocaleDateString()}
                      </td>
                      <td className="p-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                          schedule.priority === "HIGH" || schedule.priority === "CRITICAL" 
                            ? "bg-red-500/10 text-red-500" 
                            : "bg-yellow-500/10 text-yellow-500"
                        }`}>
                          {schedule.priority}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-1.5">
                        <button
                          onClick={() => handleTriggerManually(schedule.id)}
                          className="p-1.5 bg-primary/10 text-primary hover:bg-primary hover:text-white rounded-lg transition"
                          title="Generate Work Order Now"
                        >
                          <Play size={13} fill="currentColor" />
                        </button>
                        <button
                          onClick={() => handleDeleteSchedule(schedule.id)}
                          className="p-1.5 bg-destructive/10 text-destructive hover:bg-destructive hover:text-white rounded-lg transition"
                          title="Delete Schedule"
                        >
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add PM Schedule Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-card border border-border p-6 rounded-2xl max-w-lg w-full relative max-h-[90vh] overflow-y-auto space-y-4">
            <h3 className="font-bold text-lg text-foreground">Schedule Preventive Maintenance</h3>
            <form onSubmit={handleCreateSchedule} className="space-y-4">
              <div>
                <label className="block text-[10px] font-semibold text-muted-foreground mb-1 uppercase">Target Asset</label>
                <select
                  required
                  value={assetId}
                  onChange={(e) => setAssetId(e.target.value)}
                  className="w-full px-3 py-1.5 border border-border bg-secondary rounded-lg text-foreground text-xs focus:outline-none"
                >
                  <option value="">-- Choose Equipment --</option>
                  {assets.map(a => (
                    <option key={a.id} value={a.id}>{a.name} ({a.assetNumber})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-muted-foreground mb-1 uppercase">Template Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Monthly Calibration and Fluid Replacement"
                  className="w-full px-3 py-1.5 border border-border bg-secondary rounded-lg text-foreground text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-muted-foreground mb-1 uppercase">Operational Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Details concerning calibration tolerances, grease points, safety precautions..."
                  className="w-full px-3 py-1.5 border border-border bg-secondary rounded-lg text-foreground text-xs focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-semibold text-muted-foreground mb-1 uppercase">Recurrence Type</label>
                  <select
                    value={recurrenceType}
                    onChange={(e) => setRecurrenceType(e.target.value)}
                    className="w-full px-3 py-1.5 border border-border bg-secondary rounded-lg text-foreground text-xs focus:outline-none"
                  >
                    <option value="DAILY">DAILY</option>
                    <option value="WEEKLY">WEEKLY</option>
                    <option value="MONTHLY">MONTHLY</option>
                    <option value="QUARTERLY">QUARTERLY</option>
                    <option value="YEARLY">YEARLY</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-muted-foreground mb-1 uppercase">Interval</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={recurrenceInterval}
                    onChange={(e) => setRecurrenceInterval(parseInt(e.target.value))}
                    className="w-full px-3 py-1.5 border border-border bg-secondary rounded-lg text-foreground text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-muted-foreground mb-1 uppercase">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full px-3 py-1.5 border border-border bg-secondary rounded-lg text-foreground text-xs focus:outline-none"
                  >
                    <option value="LOW">LOW</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HIGH">HIGH</option>
                    <option value="CRITICAL">CRITICAL</option>
                  </select>
                </div>
              </div>

              {/* Dynamic Checklist Creator */}
              <div className="space-y-2 border-t border-border pt-4">
                <label className="block text-[10px] font-bold text-foreground uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldCheck size={14} className="text-primary" /> Verification Checklist Steps
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={checkInput}
                    onChange={(e) => setCheckInput(e.target.value)}
                    placeholder="Step details (e.g. Inspect spindle seals for wear)"
                    className="flex-1 px-3 py-1.5 border border-border bg-secondary text-foreground rounded-lg text-xs focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddCheckItem}
                    className="py-1.5 px-3 bg-secondary text-foreground hover:bg-muted text-xs font-semibold rounded-lg transition"
                  >
                    Add Step
                  </button>
                </div>
                
                {/* List of current checklist steps */}
                <div className="space-y-1.5 max-h-32 overflow-y-auto">
                  {checklist.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center text-xs p-2 rounded-lg bg-secondary/30 border border-border/40">
                      <span>{idx + 1}. {item}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveCheckItem(idx)}
                        className="text-destructive hover:text-red-600 transition"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                  {checklist.length === 0 && (
                    <p className="text-[10px] text-muted-foreground text-center py-2">Add at least one verification step to the list.</p>
                  )}
                </div>
              </div>

              <div className="flex gap-3 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="flex-1 py-2 bg-secondary text-foreground hover:bg-muted text-xs font-semibold rounded-lg transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={checklist.length === 0}
                  className="flex-1 py-2 bg-primary text-white hover:bg-primary/90 text-xs font-semibold rounded-lg transition cursor-pointer disabled:opacity-50"
                >
                  Confirm Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
