"use client";

import React, { useEffect, useState } from "react";
import { 
  Search, 
  Plus, 
  QrCode, 
  FolderTree, 
  LayoutList, 
  MapPin, 
  Activity, 
  Calendar, 
  ChevronRight, 
  ChevronDown 
} from "lucide-react";
import { apiRequest } from "../utils/api";

interface AssetsProps {
  organizationId: number;
}

export default function Assets({ organizationId }: AssetsProps) {
  const [assets, setAssets] = useState<any[]>([]);
  const [roots, setRoots] = useState<any[]>([]);
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});
  const [children, setChildren] = useState<Record<number, any[]>>({});
  const [viewMode, setViewMode] = useState<"list" | "tree">("list");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);

  // Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Production Equipment");
  const [serialNumber, setSerialNumber] = useState("");
  const [manufacturer, setManufacturer] = useState("");
  const [model, setModel] = useState("");
  const [location, setLocation] = useState("");
  const [department, setDepartment] = useState("");
  const [value, setValue] = useState("");
  const [parentId, setParentId] = useState("");
  const [status, setStatus] = useState("OPERATIONAL");

  // QR Popover State
  const [selectedQR, setSelectedQR] = useState<any>(null);

  useEffect(() => {
    loadAssets();
  }, [organizationId]);

  const loadAssets = async () => {
    try {
      setLoading(true);
      const listData = await apiRequest(`/api/assets?organizationId=${organizationId}`);
      setAssets(listData);
      const rootData = await apiRequest(`/api/assets/roots?organizationId=${organizationId}`);
      setRoots(rootData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleNode = async (id: number) => {
    if (expanded[id]) {
      setExpanded(prev => ({ ...prev, [id]: false }));
    } else {
      try {
        const childData = await apiRequest(`/api/assets/${id}/children`);
        setChildren(prev => ({ ...prev, [id]: childData }));
        setExpanded(prev => ({ ...prev, [id]: true }));
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleShowQR = async (id: number) => {
    try {
      const qrData = await apiRequest(`/api/assets/${id}/qr`);
      setSelectedQR(qrData);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        name,
        category,
        serialNumber,
        manufacturer,
        model,
        location,
        department,
        assetValue: value ? parseFloat(value) : null,
        parent: parentId ? { id: parseInt(parentId) } : null,
        status
      };
      await apiRequest(`/api/assets?organizationId=${organizationId}`, {
        method: "POST",
        body: JSON.stringify(payload)
      });
      setShowAddForm(false);
      // Reset form
      setName("");
      setSerialNumber("");
      setManufacturer("");
      setModel("");
      setLocation("");
      setDepartment("");
      setValue("");
      setParentId("");
      loadAssets();
    } catch (err) {
      alert("Error adding asset.");
    }
  };

  // Filter Assets List
  const filteredAssets = assets.filter(asset => {
    const matchesSearch = asset.name.toLowerCase().includes(search.toLowerCase()) || 
                          asset.assetNumber.toLowerCase().includes(search.toLowerCase()) ||
                          (asset.serialNumber && asset.serialNumber.toLowerCase().includes(search.toLowerCase()));
    const matchesCategory = categoryFilter === "ALL" || asset.category === categoryFilter;
    const matchesStatus = statusFilter === "ALL" || asset.status === statusFilter;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const categories = ["ALL", ...Array.from(new Set(assets.map(a => a.category)))];

  const renderTreeItem = (asset: any) => {
    const isExpanded = expanded[asset.id];
    const nodeChildren = children[asset.id] || [];

    return (
      <div key={asset.id} className="pl-4 border-l border-border/80 my-2">
        <div className="flex items-center gap-3 py-1.5 px-3 rounded-lg hover:bg-secondary/40 transition-colors">
          <button 
            onClick={() => handleToggleNode(asset.id)}
            className="p-1 hover:bg-secondary rounded text-muted-foreground"
          >
            {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>
          <div className="flex-1 flex items-center justify-between">
            <div>
              <span className="font-semibold text-sm text-foreground">{asset.name}</span>
              <span className="text-[10px] text-muted-foreground ml-2 px-1.5 py-0.5 bg-secondary rounded-full">
                {asset.assetNumber}
              </span>
            </div>
            <div className="flex items-center gap-4">
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                asset.status === "OPERATIONAL" ? "bg-emerald-500/10 text-emerald-500" : "bg-amber-500/10 text-amber-500"
              }`}>
                {asset.status}
              </span>
              <button 
                onClick={() => handleShowQR(asset.id)}
                className="p-1 hover:bg-secondary text-primary rounded"
                title="QR Code tag"
              >
                <QrCode size={14} />
              </button>
            </div>
          </div>
        </div>
        {isExpanded && nodeChildren.map(child => renderTreeItem(child))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Asset Management</h1>
          <p className="text-sm text-muted-foreground">Manage and track equipment inventory, subsystems, and lifecycles.</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="py-2 px-4 bg-primary text-white text-sm font-semibold rounded-lg shadow flex items-center gap-2 hover:bg-primary/95 transition cursor-pointer"
        >
          <Plus size={16} /> Add Asset
        </button>
      </div>

      {/* Filter and View toggles */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-xl glass-card">
        <div className="flex-1 flex flex-wrap items-center gap-3">
          <div className="relative w-full max-w-xs">
            <Search className="absolute left-2.5 top-2.5 text-muted-foreground" size={16} />
            <input
              type="text"
              placeholder="Search assets..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 border border-border bg-card text-foreground rounded-lg text-xs focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-1.5 border border-border bg-card text-foreground rounded-lg text-xs focus:ring-1 focus:ring-primary focus:outline-none"
          >
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 border border-border bg-card text-foreground rounded-lg text-xs focus:ring-1 focus:ring-primary focus:outline-none"
          >
            <option value="ALL">ALL STATUSES</option>
            <option value="OPERATIONAL">OPERATIONAL</option>
            <option value="UNDER_MAINTENANCE">UNDER MAINTENANCE</option>
            <option value="DECOMMISSIONED">DECOMMISSIONED</option>
          </select>
        </div>

        {/* View Toggle */}
        <div className="flex bg-secondary p-0.5 rounded-lg shrink-0">
          <button
            onClick={() => setViewMode("list")}
            className={`p-1.5 rounded-md ${viewMode === "list" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
            title="List View"
          >
            <LayoutList size={16} />
          </button>
          <button
            onClick={() => setViewMode("tree")}
            className={`p-1.5 rounded-md ${viewMode === "tree" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
            title="Hierarchy Tree"
          >
            <FolderTree size={16} />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="h-40 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : viewMode === "list" ? (
        /* List View Table */
        <div className="rounded-xl glass-card overflow-hidden border border-border">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-secondary/40 text-xs font-semibold text-muted-foreground border-b border-border">
                  <th className="p-4">Asset Tag</th>
                  <th className="p-4">Name</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Location</th>
                  <th className="p-4">Manufacturer</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-xs">
                {filteredAssets.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-muted-foreground">No assets found matching filters.</td>
                  </tr>
                ) : (
                  filteredAssets.map((asset) => (
                    <tr key={asset.id} className="hover:bg-secondary/20 transition-colors">
                      <td className="p-4 font-mono font-bold text-primary">{asset.assetNumber}</td>
                      <td className="p-4">
                        <div className="font-semibold text-foreground">{asset.name}</div>
                        {asset.parent && <div className="text-[10px] text-muted-foreground">Subsystem of: {asset.parent.name}</div>}
                      </td>
                      <td className="p-4 text-muted-foreground">{asset.category}</td>
                      <td className="p-4 flex items-center gap-1.5 text-muted-foreground">
                        <MapPin size={12} /> {asset.location}
                      </td>
                      <td className="p-4 text-muted-foreground">{asset.manufacturer || "-"}</td>
                      <td className="p-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase inline-flex items-center gap-1 ${
                          asset.status === "OPERATIONAL" ? "bg-emerald-500/10 text-emerald-500" : "bg-amber-500/10 text-amber-500"
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${asset.status === "OPERATIONAL" ? "bg-emerald-500" : "bg-amber-500"}`} />
                          {asset.status.replace("_", " ")}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => handleShowQR(asset.id)}
                          className="p-1.5 bg-secondary text-foreground hover:bg-primary hover:text-white rounded-lg transition"
                          title="Generate QR Tag"
                        >
                          <QrCode size={14} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Hierarchical Tree View */
        <div className="p-5 rounded-xl glass-card">
          <h3 className="text-sm font-bold text-foreground mb-4">Equipment Hierarchy Map</h3>
          {roots.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-6">No top-level root assets defined.</p>
          ) : (
            roots.map(root => renderTreeItem(root))
          )}
        </div>
      )}

      {/* QR Code Dialog Modal */}
      {selectedQR && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-card border border-border p-6 rounded-2xl max-w-sm w-full text-center relative space-y-4">
            <h3 className="font-bold text-lg text-foreground">Equipment Identification Tag</h3>
            <p className="text-xs text-muted-foreground">Asset Tag Number: <strong className="font-mono text-primary">{selectedQR.assetNumber}</strong></p>
            
            {/* Draw Raw SVG QR */}
            <div 
              className="mx-auto border border-border p-3 bg-white rounded-xl w-32 h-32 flex items-center justify-center"
              dangerouslySetInnerHTML={{ __html: selectedQR.qrSvg }}
            />
            
            <div className="text-[10px] text-muted-foreground space-y-1">
              <p>Scan with any mobile CMMS camera reader to</p>
              <p>retrieve history logs, manuals, or create tickets.</p>
            </div>
            
            <button
              onClick={() => setSelectedQR(null)}
              className="w-full py-2 bg-secondary text-foreground hover:bg-muted text-xs font-semibold rounded-lg transition cursor-pointer"
            >
              Close Tag
            </button>
          </div>
        </div>
      )}

      {/* Add Asset Dialog Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-card border border-border p-6 rounded-2xl max-w-md w-full relative max-h-[90vh] overflow-y-auto space-y-4">
            <h3 className="font-bold text-lg text-foreground">Register New Asset</h3>
            <form onSubmit={handleAddAsset} className="space-y-3">
              <div>
                <label className="block text-[10px] font-semibold text-muted-foreground mb-1 uppercase">Asset Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="CNC Milling Spindle B"
                  className="w-full px-3 py-1.5 border border-border bg-secondary rounded-lg text-foreground text-xs focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-semibold text-muted-foreground mb-1 uppercase">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-1.5 border border-border bg-secondary rounded-lg text-foreground text-xs focus:outline-none"
                  >
                    <option value="Production Equipment">Production Equipment</option>
                    <option value="Hydraulics">Hydraulics</option>
                    <option value="Electrical">Electrical</option>
                    <option value="Material Handling">Material Handling</option>
                    <option value="HVAC">HVAC</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-muted-foreground mb-1 uppercase">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full px-3 py-1.5 border border-border bg-secondary rounded-lg text-foreground text-xs focus:outline-none"
                  >
                    <option value="OPERATIONAL">OPERATIONAL</option>
                    <option value="UNDER_MAINTENANCE">UNDER MAINTENANCE</option>
                    <option value="DECOMMISSIONED">DECOMMISSIONED</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-semibold text-muted-foreground mb-1 uppercase">Serial Number</label>
                  <input
                    type="text"
                    value={serialNumber}
                    onChange={(e) => setSerialNumber(e.target.value)}
                    placeholder="SN-98102B"
                    className="w-full px-3 py-1.5 border border-border bg-secondary rounded-lg text-foreground text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-muted-foreground mb-1 uppercase">Parent Asset (Hierarchy)</label>
                  <select
                    value={parentId}
                    onChange={(e) => setParentId(e.target.value)}
                    className="w-full px-3 py-1.5 border border-border bg-secondary rounded-lg text-foreground text-xs focus:outline-none"
                  >
                    <option value="">None (Root Asset)</option>
                    {assets.filter(a => !a.parent).map(a => (
                      <option key={a.id} value={a.id}>{a.name} ({a.assetNumber})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-semibold text-muted-foreground mb-1 uppercase">Manufacturer</label>
                  <input
                    type="text"
                    value={manufacturer}
                    onChange={(e) => setManufacturer(e.target.value)}
                    placeholder="Rexroth"
                    className="w-full px-3 py-1.5 border border-border bg-secondary rounded-lg text-foreground text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-muted-foreground mb-1 uppercase">Model</label>
                  <input
                    type="text"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    placeholder="CytroPac"
                    className="w-full px-3 py-1.5 border border-border bg-secondary rounded-lg text-foreground text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="block text-[10px] font-semibold text-muted-foreground mb-1 uppercase">Location</label>
                  <input
                    type="text"
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Bldg A, Sec 3"
                    className="w-full px-3 py-1.5 border border-border bg-secondary rounded-lg text-foreground text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-muted-foreground mb-1 uppercase">Asset Value ($)</label>
                  <input
                    type="number"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    placeholder="12000"
                    className="w-full px-3 py-1.5 border border-border bg-secondary rounded-lg text-foreground text-xs focus:outline-none"
                  />
                </div>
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
                  Save Asset
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
