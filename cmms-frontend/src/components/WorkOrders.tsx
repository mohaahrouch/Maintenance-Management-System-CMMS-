"use client";

import React, { useEffect, useState } from "react";
import { 
  ClipboardCheck, 
  Clock, 
  MessageSquare, 
  History, 
  UserPlus, 
  PackageMinus, 
  Plus, 
  MapPin, 
  AlertOctagon,
  Eye
} from "lucide-react";
import { apiRequest } from "../utils/api";

interface WorkOrdersProps {
  organizationId: number;
  user: any;
}

export default function WorkOrders({ organizationId, user }: WorkOrdersProps) {
  const [workOrders, setWorkOrders] = useState<any[]>([]);
  const [selectedWO, setSelectedWO] = useState<any>(null);
  const [technicians, setTechnicians] = useState<any[]>([]);
  const [parts, setParts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Comments and logs state
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState("");
  const [activities, setActivities] = useState<any[]>([]);

  // Parts consumption form state
  const [selectedPartId, setSelectedPartId] = useState("");
  const [partQty, setPartQty] = useState(1);

  // New Work order form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [assets, setAssets] = useState<any[]>([]);
  const [selectedAssetId, setSelectedAssetId] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [estHours, setEstHours] = useState("");

  const isTech = user.role === "TECHNICIAN";

  useEffect(() => {
    loadWorkOrders();
    loadContextData();
  }, [organizationId]);

  const loadWorkOrders = async () => {
    try {
      setLoading(true);
      const data = await apiRequest(`/api/work-orders?organizationId=${organizationId}`);
      // If technician, filter to show only their assigned work orders
      if (isTech) {
        setWorkOrders(data.filter((w: any) => w.technician && w.technician.username === user.username));
      } else {
        setWorkOrders(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadContextData = async () => {
    try {
      const techList = await apiRequest(`/api/technicians?organizationId=${organizationId}`);
      setTechnicians(techList);
      const assetList = await apiRequest(`/api/assets?organizationId=${organizationId}`);
      setAssets(assetList.filter((a: any) => a.status !== "DECOMMISSIONED"));
      const partsList = await apiRequest(`/api/inventory?organizationId=${organizationId}`);
      setParts(partsList);
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenDetail = async (wo: any) => {
    setSelectedWO(wo);
    try {
      const commentList = await apiRequest(`/api/work-orders/${wo.id}/comments`);
      setComments(commentList);
      const activityList = await apiRequest(`/api/work-orders/${wo.id}/activities`);
      setActivities(activityList);
    } catch (err) {
      console.error(err);
    }
  };

  const handleStatusChange = async (woId: number, status: string) => {
    try {
      const updated = await apiRequest(`/api/work-orders/${woId}/status?status=${status}&username=${user.username}`, {
        method: "PATCH"
      });
      // Refresh current WO detail state
      handleOpenDetail(updated);
      loadWorkOrders();
    } catch (err) {
      alert("Failed to update status.");
    }
  };

  const handleAssignTech = async (woId: number, techId: number) => {
    try {
      const updated = await apiRequest(`/api/work-orders/${woId}/assign?technicianId=${techId}&username=${user.username}`, {
        method: "PATCH"
      });
      handleOpenDetail(updated);
      loadWorkOrders();
    } catch (err) {
      alert("Failed to assign technician.");
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    try {
      const saved = await apiRequest(`/api/work-orders/${selectedWO.id}/comments?username=${user.username}`, {
        method: "POST",
        body: JSON.stringify({ comment: newComment })
      });
      setComments(prev => [...prev, saved]);
      setNewComment("");
    } catch (err) {
      alert("Error adding comment.");
    }
  };

  const handleConsumePart = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPartId) return;
    try {
      await apiRequest(`/api/work-orders/${selectedWO.id}/parts?partId=${selectedPartId}&quantityUsed=${partQty}&username=${user.username}`, {
        method: "POST"
      });
      // Refresh
      const updatedWO = await apiRequest(`/api/work-orders/${selectedWO.id}`);
      handleOpenDetail(updatedWO);
      loadWorkOrders();
      // Reload parts stock list
      const partsList = await apiRequest(`/api/inventory?organizationId=${organizationId}`);
      setParts(partsList);
      setSelectedPartId("");
      setPartQty(1);
    } catch (err: any) {
      alert(err.message || "Failed to log part consumption.");
    }
  };

  const handleAddWorkOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssetId || !description.trim()) return;
    try {
      const payload = {
        asset: { id: parseInt(selectedAssetId) },
        priority,
        description,
        dueDate: dueDate ? dueDate + "T17:00:00" : null,
        estimatedHours: estHours ? parseFloat(estHours) : null
      };
      await apiRequest(`/api/work-orders?organizationId=${organizationId}`, {
        method: "POST",
        body: JSON.stringify(payload)
      });
      setShowAddForm(false);
      setDescription("");
      setSelectedAssetId("");
      setDueDate("");
      setEstHours("");
      loadWorkOrders();
    } catch (err) {
      alert("Failed to create work order.");
    }
  };

  // Kanban Columns configuration
  const columns = ["NEW", "ASSIGNED", "IN_PROGRESS", "WAITING_PARTS", "COMPLETED", "CLOSED"];

  const getPriorityStyle = (prio: string) => {
    switch (prio.toUpperCase()) {
      case "CRITICAL": return "bg-red-500/10 text-red-500 border border-red-500/30";
      case "HIGH": return "bg-orange-500/10 text-orange-500 border border-orange-500/30";
      case "MEDIUM": return "bg-yellow-500/10 text-yellow-500 border border-yellow-500/30";
      default: return "bg-sky-500/10 text-sky-500 border border-sky-500/30";
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Title Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Work Orders Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            {isTech ? "Your assigned maintenance schedule and diagnostic tasks." : "Oversee corrective tasks and technician assignments."}
          </p>
        </div>
        {!isTech && (
          <button
            onClick={() => setShowAddForm(true)}
            className="py-2 px-4 bg-primary text-white text-sm font-semibold rounded-lg shadow flex items-center gap-2 hover:bg-primary/95 transition cursor-pointer"
          >
            <Plus size={16} /> Create Work Order
          </button>
        )}
      </div>

      {loading ? (
        <div className="h-40 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : (
        /* Kanban Columns Container */
        <div className="flex gap-4 overflow-x-auto pb-4 max-h-[80vh] min-h-[500px]">
          {columns.map((column) => {
            const list = workOrders.filter(wo => wo.status === column);
            return (
              <div key={column} className="w-72 shrink-0 flex flex-col bg-secondary/35 rounded-xl border border-border/80 p-3 space-y-3">
                {/* Column Title */}
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-bold text-foreground tracking-wide uppercase">{column.replace("_", " ")}</span>
                  <span className="text-[10px] bg-secondary text-muted-foreground px-2 py-0.5 rounded-full font-bold">
                    {list.length}
                  </span>
                </div>

                {/* Cards List */}
                <div className="flex-1 space-y-3 overflow-y-auto pr-0.5">
                  {list.map((wo) => (
                    <div
                      key={wo.id}
                      onClick={() => handleOpenDetail(wo)}
                      className="p-4 rounded-xl bg-card border border-border/80 shadow-sm hover:shadow-md cursor-pointer hover:border-primary/45 transition duration-200 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-mono text-muted-foreground font-semibold">{wo.workOrderNumber}</span>
                        <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold uppercase ${getPriorityStyle(wo.priority)}`}>
                          {wo.priority}
                        </span>
                      </div>

                      <h4 className="text-xs font-bold text-foreground line-clamp-1">{wo.asset.name}</h4>
                      <p className="text-[11px] text-muted-foreground line-clamp-2">{wo.description}</p>

                      <div className="flex items-center justify-between border-t border-border/60 pt-2 text-[10px] text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <MapPin size={10} /> {wo.asset.location.split(",")[0]}
                        </span>
                        <span className="font-semibold text-foreground bg-secondary/80 px-1.5 py-0.5 rounded">
                          {wo.technician ? wo.technician.fullName.split(" ")[0] : "Unassigned"}
                        </span>
                      </div>
                    </div>
                  ))}
                  {list.length === 0 && (
                    <div className="h-24 flex items-center justify-center border border-dashed border-border/60 rounded-xl text-[10px] text-muted-foreground/70">
                      Empty column
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Work Order Detail Sliding Drawer / Overlay Modal */}
      {selectedWO && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-end z-50 transition-opacity duration-300">
          <div className="w-full max-w-2xl bg-card border-l border-border h-full flex flex-col shadow-2xl relative animate-in slide-in-from-right duration-200">
            {/* Header */}
            <div className="p-4 border-b border-border flex items-center justify-between bg-secondary/15">
              <div>
                <span className="text-xs font-mono text-primary font-bold">{selectedWO.workOrderNumber}</span>
                <h3 className="font-bold text-foreground text-sm">{selectedWO.asset.name}</h3>
              </div>
              <button
                onClick={() => setSelectedWO(null)}
                className="py-1.5 px-3 bg-secondary text-foreground hover:bg-muted text-xs font-semibold rounded-lg transition cursor-pointer"
              >
                Close
              </button>
            </div>

            {/* Content Body (Scrollable) */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              {/* Asset metadata */}
              <div className="grid grid-cols-2 gap-4 text-xs p-4 rounded-xl bg-secondary/30">
                <div>
                  <span className="text-muted-foreground block uppercase text-[10px] font-semibold">Priority</span>
                  <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase mt-1 ${getPriorityStyle(selectedWO.priority)}`}>
                    {selectedWO.priority}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground block uppercase text-[10px] font-semibold">Cost Accumulation</span>
                  <span className="font-bold text-foreground block mt-1">${selectedWO.totalCost?.toFixed(2)}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block uppercase text-[10px] font-semibold">Technician</span>
                  {isTech ? (
                    <span className="font-bold text-foreground block mt-1">{selectedWO.technician?.fullName || "Unassigned"}</span>
                  ) : (
                    <select
                      value={selectedWO.technician?.id || ""}
                      onChange={(e) => handleAssignTech(selectedWO.id, parseInt(e.target.value))}
                      className="mt-1 block w-full px-2 py-1 bg-card border border-border text-foreground rounded focus:outline-none"
                    >
                      <option value="">Unassigned</option>
                      {technicians.map(t => <option key={t.userId} value={t.userId}>{t.fullName}</option>)}
                    </select>
                  )}
                </div>
                <div>
                  <span className="text-muted-foreground block uppercase text-[10px] font-semibold">State</span>
                  <select
                    value={selectedWO.status}
                    onChange={(e) => handleStatusChange(selectedWO.id, e.target.value)}
                    className="mt-1 block w-full px-2 py-1 bg-card border border-border text-foreground rounded focus:outline-none uppercase font-bold text-primary"
                  >
                    {columns.map(col => <option key={col} value={col}>{col.replace("_", " ")}</option>)}
                  </select>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">Task Instructions</h4>
                <p className="text-xs text-muted-foreground whitespace-pre-wrap leading-relaxed p-4 rounded-xl bg-secondary/15 border border-border/40">
                  {selectedWO.description}
                </p>
              </div>

              {/* Spare Parts Allocation Panel */}
              <div className="space-y-3 border-t border-border pt-4">
                <h4 className="text-xs font-bold text-foreground flex items-center gap-2 uppercase tracking-wider">
                  <PackageMinus size={15} /> Consumed Inventory Parts
                </h4>
                <form onSubmit={handleConsumePart} className="flex gap-2 items-end">
                  <div className="flex-1">
                    <label className="block text-[9px] font-semibold text-muted-foreground uppercase mb-0.5">Select Part</label>
                    <select
                      required
                      value={selectedPartId}
                      onChange={(e) => setSelectedPartId(e.target.value)}
                      className="w-full px-2.5 py-1.5 border border-border bg-secondary rounded-lg text-foreground text-xs focus:outline-none"
                    >
                      <option value="">-- Choose Spare Part --</option>
                      {parts.map(p => (
                        <option key={p.id} value={p.id} disabled={p.quantityInStock <= 0}>
                          {p.name} ({p.partNumber}) - In Stock: {p.quantityInStock}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="w-20">
                    <label className="block text-[9px] font-semibold text-muted-foreground uppercase mb-0.5">Qty</label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={partQty}
                      onChange={(e) => setPartQty(parseInt(e.target.value))}
                      className="w-full px-2.5 py-1.5 border border-border bg-secondary rounded-lg text-foreground text-xs focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="py-1.5 px-4 bg-primary text-white text-xs font-semibold rounded-lg hover:bg-primary/90 cursor-pointer"
                  >
                    Deduct
                  </button>
                </form>
              </div>

              {/* Chat Thread */}
              <div className="space-y-3 border-t border-border pt-4">
                <h4 className="text-xs font-bold text-foreground flex items-center gap-2 uppercase tracking-wider">
                  <MessageSquare size={15} /> Technician Log Feed
                </h4>
                <div className="space-y-3 max-h-48 overflow-y-auto bg-secondary/15 rounded-xl p-3 border border-border/40">
                  {comments.map((c) => (
                    <div key={c.id} className="text-xs space-y-1">
                      <div className="flex justify-between text-[10px] text-muted-foreground font-semibold">
                        <span>{c.user.fullName} ({c.user.role.replace("_", " ")})</span>
                        <span>{new Date(c.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                      </div>
                      <p className="text-foreground bg-card p-2 rounded-lg border border-border/50">{c.comment}</p>
                    </div>
                  ))}
                  {comments.length === 0 && (
                    <p className="text-[10px] text-muted-foreground text-center py-4">No comments logged yet.</p>
                  )}
                </div>
                <form onSubmit={handleAddComment} className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Report progress, upload logs, or flag concerns..."
                    className="flex-1 px-3 py-1.5 border border-border bg-secondary text-foreground rounded-lg text-xs focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-primary text-white text-xs font-semibold rounded-lg hover:bg-primary/95 transition cursor-pointer"
                  >
                    Send
                  </button>
                </form>
              </div>

              {/* History logs */}
              <div className="space-y-3 border-t border-border pt-4">
                <h4 className="text-xs font-bold text-foreground flex items-center gap-2 uppercase tracking-wider">
                  <History size={15} /> Activity Audit History
                </h4>
                <div className="divide-y divide-border/60 text-[10px] text-muted-foreground max-h-32 overflow-y-auto">
                  {activities.map((a) => (
                    <div key={a.id} className="py-2 flex justify-between gap-4">
                      <span>{a.actionDescription}</span>
                      <span className="shrink-0">{new Date(a.createdAt).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add WO Dialog Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-card border border-border p-6 rounded-2xl max-w-md w-full relative space-y-4">
            <h3 className="font-bold text-lg text-foreground">Create Corrective Work Order</h3>
            <form onSubmit={handleAddWorkOrder} className="space-y-3">
              <div>
                <label className="block text-[10px] font-semibold text-muted-foreground mb-1 uppercase">Target Asset</label>
                <select
                  required
                  value={selectedAssetId}
                  onChange={(e) => setSelectedAssetId(e.target.value)}
                  className="w-full px-3 py-1.5 border border-border bg-secondary rounded-lg text-foreground text-xs focus:outline-none"
                >
                  <option value="">-- Choose Asset --</option>
                  {assets.map(a => (
                    <option key={a.id} value={a.id}>{a.name} ({a.assetNumber})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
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
                <div>
                  <label className="block text-[10px] font-semibold text-muted-foreground mb-1 uppercase">Estimated Hours</label>
                  <input
                    type="number"
                    step="0.5"
                    value={estHours}
                    onChange={(e) => setEstHours(e.target.value)}
                    placeholder="2.5"
                    className="w-full px-3 py-1.5 border border-border bg-secondary rounded-lg text-foreground text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-muted-foreground mb-1 uppercase">Due Date</label>
                <input
                  type="date"
                  required
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3 py-1.5 border border-border bg-secondary rounded-lg text-foreground text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-muted-foreground mb-1 uppercase">Work Description</label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe repair procedures, symptoms noticed, and steps required..."
                  className="w-full px-3 py-1.5 border border-border bg-secondary rounded-lg text-foreground text-xs focus:outline-none"
                />
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="flex-1 py-2 bg-secondary text-foreground hover:bg-muted text-xs font-semibold rounded-lg transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-primary text-white hover:bg-primary/90 text-xs font-semibold rounded-lg transition cursor-pointer"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
