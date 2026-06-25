"use client";

import React, { useEffect, useState } from "react";
import { Plus, AlertTriangle, Package, ShoppingCart, Trash2, Pencil, Check, X } from "lucide-react";
import { apiRequest } from "../utils/api";

interface InventoryProps {
  organizationId: number;
  user: any;
}

export default function Inventory({ organizationId, user }: InventoryProps) {
  const [parts, setParts] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  // Form state
  const [partNumber, setPartNumber] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Mechanical");
  const [supplier, setSupplier] = useState("");
  const [qty, setQty] = useState(0);
  const [minStock, setMinStock] = useState(5);
  const [unitCost, setUnitCost] = useState("");
  const [location, setLocation] = useState("");

  useEffect(() => {
    loadInventory();
  }, [organizationId]);

  const loadInventory = async () => {
    try {
      setLoading(true);
      const [allParts, lowStock] = await Promise.all([
        apiRequest(`/api/inventory?organizationId=${organizationId}`),
        apiRequest(`/api/inventory/alerts?organizationId=${organizationId}`)
      ]);
      setParts(allParts);
      setAlerts(lowStock);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePart = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = { partNumber, name, category, supplier, quantityInStock: qty, minimumStock: minStock, unitCost: parseFloat(unitCost) || 0, location };
      await apiRequest(`/api/inventory?organizationId=${organizationId}`, {
        method: "POST",
        body: JSON.stringify(payload)
      });
      setShowAddForm(false);
      resetForm();
      loadInventory();
    } catch (err) {
      alert("Failed to add spare part.");
    }
  };

  const handleUpdatePart = async (part: any) => {
    try {
      await apiRequest(`/api/inventory/${part.id}`, {
        method: "PUT",
        body: JSON.stringify(part)
      });
      setEditingId(null);
      loadInventory();
    } catch (err) {
      alert("Failed to update part.");
    }
  };

  const handlePurchaseRequest = async (partId: number, partName: string) => {
    const qty = prompt(`How many units of "${partName}" do you want to request?`, "10");
    if (!qty) return;
    try {
      await apiRequest(`/api/inventory/${partId}/purchase-request?quantityRequested=${qty}&username=${user.username}`, {
        method: "POST"
      });
      alert("Purchase request submitted successfully for manager approval.");
    } catch (err) {
      alert("Failed to submit purchase request.");
    }
  };

  const handleDeletePart = async (id: number) => {
    if (!confirm("Delete this spare part?")) return;
    try {
      await apiRequest(`/api/inventory/${id}`, { method: "DELETE" });
      loadInventory();
    } catch (err) {
      alert("Failed to delete part.");
    }
  };

  const resetForm = () => {
    setPartNumber(""); setName(""); setCategory("Mechanical");
    setSupplier(""); setQty(0); setMinStock(5); setUnitCost(""); setLocation("");
  };

  const totalValue = parts.reduce((sum, p) => sum + (p.quantityInStock * p.unitCost), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Spare Parts Inventory</h1>
          <p className="text-sm text-muted-foreground">Monitor stock levels, valuation, and procurement requisitions.</p>
        </div>
        <button onClick={() => setShowAddForm(true)} className="py-2 px-4 bg-primary text-white text-sm font-semibold rounded-lg shadow flex items-center gap-2 hover:bg-primary/95 transition cursor-pointer">
          <Plus size={16} /> Add Part
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl glass-card flex items-center gap-4">
          <div className="p-3 bg-primary/10 rounded-lg text-primary"><Package size={20} /></div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase">Total SKUs</p>
            <p className="text-2xl font-bold text-foreground">{parts.length}</p>
          </div>
        </div>
        <div className={`p-4 rounded-xl glass-card flex items-center gap-4 ${alerts.length > 0 ? "border-destructive/30" : ""}`}>
          <div className={`p-3 rounded-lg ${alerts.length > 0 ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground"}`}>
            <AlertTriangle size={20} />
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase">Low Stock Alerts</p>
            <p className={`text-2xl font-bold ${alerts.length > 0 ? "text-destructive" : "text-foreground"}`}>{alerts.length}</p>
          </div>
        </div>
        <div className="p-4 rounded-xl glass-card flex items-center gap-4">
          <div className="p-3 bg-emerald-500/10 rounded-lg text-emerald-500"><ShoppingCart size={20} /></div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase">Inventory Valuation</p>
            <p className="text-2xl font-bold text-foreground">${totalValue.toFixed(2)}</p>
          </div>
        </div>
      </div>

      {/* Low-stock Alert Banners */}
      {alerts.length > 0 && (
        <div className="p-4 rounded-xl bg-destructive/5 border border-destructive/25 space-y-2">
          <h3 className="text-xs font-bold text-destructive flex items-center gap-2 uppercase tracking-wider">
            <AlertTriangle size={14} /> Reorder Required — {alerts.length} Part(s) Below Threshold
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {alerts.map(a => (
              <div key={a.id} className="flex items-center justify-between p-2 bg-card rounded-lg border border-destructive/20 text-xs">
                <div>
                  <span className="font-bold text-foreground">{a.name}</span>
                  <span className="text-muted-foreground ml-2 font-mono text-[10px]">{a.partNumber}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-destructive font-bold">Stock: {a.quantityInStock} / Min: {a.minimumStock}</span>
                  <button
                    onClick={() => handlePurchaseRequest(a.id, a.name)}
                    className="py-0.5 px-2 bg-destructive text-white text-[10px] font-bold rounded hover:bg-red-700 transition cursor-pointer"
                  >
                    Request
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Inventory Table */}
      {loading ? (
        <div className="h-40 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : (
        <div className="rounded-xl glass-card overflow-hidden border border-border">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-secondary/40 text-xs font-semibold text-muted-foreground border-b border-border">
                  <th className="p-4">Part Number</th>
                  <th className="p-4">Name</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Supplier</th>
                  <th className="p-4">In Stock</th>
                  <th className="p-4">Min. Stock</th>
                  <th className="p-4">Unit Cost</th>
                  <th className="p-4">Total Value</th>
                  <th className="p-4">Location</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-xs">
                {parts.length === 0 ? (
                  <tr><td colSpan={10} className="p-8 text-center text-muted-foreground">No spare parts in inventory.</td></tr>
                ) : (
                  parts.map((part) => {
                    const isLow = part.quantityInStock < part.minimumStock;
                    const isEditing = editingId === part.id;
                    return (
                      <tr key={part.id} className={`hover:bg-secondary/20 transition-colors ${isLow ? "bg-destructive/5" : ""}`}>
                        <td className="p-4 font-mono font-bold text-primary">{part.partNumber}</td>
                        <td className="p-4 font-semibold text-foreground">{part.name}</td>
                        <td className="p-4 text-muted-foreground">{part.category}</td>
                        <td className="p-4 text-muted-foreground">{part.supplier || "—"}</td>
                        <td className="p-4">
                          {isEditing ? (
                            <input type="number" defaultValue={part.quantityInStock} id={`qty-${part.id}`}
                              className="w-16 px-2 py-0.5 border border-border rounded bg-secondary text-foreground" />
                          ) : (
                            <span className={`font-bold ${isLow ? "text-destructive" : "text-foreground"}`}>
                              {part.quantityInStock} {isLow && <AlertTriangle className="inline ml-1" size={11} />}
                            </span>
                          )}
                        </td>
                        <td className="p-4 text-muted-foreground">{part.minimumStock}</td>
                        <td className="p-4 text-muted-foreground">${part.unitCost?.toFixed(2)}</td>
                        <td className="p-4 font-semibold text-foreground">${(part.quantityInStock * part.unitCost).toFixed(2)}</td>
                        <td className="p-4 text-muted-foreground">{part.location || "—"}</td>
                        <td className="p-4 text-right space-x-1">
                          {isEditing ? (
                            <>
                              <button onClick={() => handleUpdatePart({
                                ...part,
                                quantityInStock: parseInt((document.getElementById(`qty-${part.id}`) as HTMLInputElement)?.value || part.quantityInStock)
                              })} className="p-1.5 bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500 hover:text-white rounded transition cursor-pointer"><Check size={12} /></button>
                              <button onClick={() => setEditingId(null)} className="p-1.5 bg-secondary text-muted-foreground hover:bg-muted rounded transition cursor-pointer"><X size={12} /></button>
                            </>
                          ) : (
                            <>
                              <button onClick={() => setEditingId(part.id)} className="p-1.5 bg-secondary text-foreground hover:bg-muted rounded transition cursor-pointer"><Pencil size={12} /></button>
                              <button onClick={() => handlePurchaseRequest(part.id, part.name)} className="p-1.5 bg-primary/10 text-primary hover:bg-primary hover:text-white rounded transition cursor-pointer"><ShoppingCart size={12} /></button>
                              <button onClick={() => handleDeletePart(part.id)} className="p-1.5 bg-destructive/10 text-destructive hover:bg-destructive hover:text-white rounded transition cursor-pointer"><Trash2 size={12} /></button>
                            </>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Part Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-card border border-border p-6 rounded-2xl max-w-md w-full space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="font-bold text-lg text-foreground">Register Spare Part</h3>
            <form onSubmit={handleCreatePart} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-semibold text-muted-foreground mb-1 uppercase">Part Number</label>
                  <input type="text" value={partNumber} onChange={e => setPartNumber(e.target.value)} placeholder="PRT-XXXX (auto if blank)"
                    className="w-full px-3 py-1.5 border border-border bg-secondary rounded-lg text-foreground text-xs focus:outline-none" />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-muted-foreground mb-1 uppercase">Category</label>
                  <select value={category} onChange={e => setCategory(e.target.value)}
                    className="w-full px-3 py-1.5 border border-border bg-secondary rounded-lg text-foreground text-xs focus:outline-none">
                    <option>Mechanical</option><option>Electrical</option><option>Filters</option>
                    <option>Fluids</option><option>Fasteners</option><option>Pneumatic</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-muted-foreground mb-1 uppercase">Part Name</label>
                <input type="text" required value={name} onChange={e => setName(e.target.value)} placeholder="Hydraulic Pump Seal Kit"
                  className="w-full px-3 py-1.5 border border-border bg-secondary rounded-lg text-foreground text-xs focus:outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-semibold text-muted-foreground mb-1 uppercase">Supplier</label>
                  <input type="text" value={supplier} onChange={e => setSupplier(e.target.value)} placeholder="Rexroth Parts"
                    className="w-full px-3 py-1.5 border border-border bg-secondary rounded-lg text-foreground text-xs focus:outline-none" />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-muted-foreground mb-1 uppercase">Warehouse Location</label>
                  <input type="text" value={location} onChange={e => setLocation(e.target.value)} placeholder="Aisle 2, Shelf A"
                    className="w-full px-3 py-1.5 border border-border bg-secondary rounded-lg text-foreground text-xs focus:outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-semibold text-muted-foreground mb-1 uppercase">Qty in Stock</label>
                  <input type="number" min={0} required value={qty} onChange={e => setQty(parseInt(e.target.value))}
                    className="w-full px-3 py-1.5 border border-border bg-secondary rounded-lg text-foreground text-xs focus:outline-none" />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-muted-foreground mb-1 uppercase">Min. Stock</label>
                  <input type="number" min={0} required value={minStock} onChange={e => setMinStock(parseInt(e.target.value))}
                    className="w-full px-3 py-1.5 border border-border bg-secondary rounded-lg text-foreground text-xs focus:outline-none" />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-muted-foreground mb-1 uppercase">Unit Cost ($)</label>
                  <input type="number" min={0} step="0.01" value={unitCost} onChange={e => setUnitCost(e.target.value)} placeholder="0.00"
                    className="w-full px-3 py-1.5 border border-border bg-secondary rounded-lg text-foreground text-xs focus:outline-none" />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setShowAddForm(false); resetForm(); }} className="flex-1 py-2 bg-secondary text-foreground text-xs font-semibold rounded-lg cursor-pointer">Cancel</button>
                <button type="submit" className="flex-1 py-2 bg-primary text-white text-xs font-semibold rounded-lg hover:bg-primary/90 cursor-pointer">Save Part</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
