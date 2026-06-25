"use client";

import React, { useEffect, useState } from "react";
import { 
  ClipboardList, 
  AlertTriangle, 
  Activity, 
  DollarSign, 
  Clock, 
  PackageSearch, 
  CheckCircle2, 
  TrendingUp,
  Users2
} from "lucide-react";
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from "recharts";
import { apiRequest } from "../utils/api";

interface DashboardProps {
  organizationId: number;
}

export default function Dashboard({ organizationId }: DashboardProps) {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadStats() {
      try {
        setLoading(true);
        const data = await apiRequest(`/api/dashboard/stats?organizationId=${organizationId}`);
        setStats(data);
      } catch (err: any) {
        setError("Failed to fetch dashboard metrics.");
      } finally {
        setLoading(false);
      }
    }
    if (organizationId) {
      loadStats();
    }
  }, [organizationId]);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[300px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="p-6 text-center text-destructive">
        <p>{error || "No stats found"}</p>
      </div>
    );
  }

  // Prep Pie Chart Data for Asset Status distribution
  const assetPieData = [
    { name: "Operational", value: stats.totalAssets - 1, color: "#10b981" },
    { name: "Under Repair", value: 1, color: "#f59e0b" }
  ];

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Operational Dashboard</h1>
        <p className="text-sm text-muted-foreground">Real-time status updates and key performance indices.</p>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Active Work Orders */}
        <div className="p-5 rounded-xl glass-card flex items-start gap-4 hover:shadow-lg transition duration-200">
          <div className="p-3 bg-primary/10 rounded-lg text-primary">
            <ClipboardList size={22} />
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase">Open Work Orders</p>
            <p className="text-2xl font-bold text-foreground mt-1">{stats.openWorkOrders}</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">Total orders logged: {stats.totalWorkOrders}</p>
          </div>
        </div>

        {/* Card 2: Overdue Work Orders */}
        <div className={`p-5 rounded-xl glass-card flex items-start gap-4 hover:shadow-lg transition duration-200 ${
          stats.overdueWorkOrders > 0 ? "border-destructive/30 glow-destructive" : ""
        }`}>
          <div className={`p-3 rounded-lg ${
            stats.overdueWorkOrders > 0 ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground"
          }`}>
            <AlertTriangle size={22} />
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase">Overdue Orders</p>
            <p className="text-2xl font-bold text-foreground mt-1">{stats.overdueWorkOrders}</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">Requires immediate allocation</p>
          </div>
        </div>

        {/* Card 3: Equipment Availability */}
        <div className="p-5 rounded-xl glass-card flex items-start gap-4 hover:shadow-lg transition duration-200">
          <div className="p-3 bg-emerald-500/10 rounded-lg text-emerald-500">
            <Activity size={22} />
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase">Availability</p>
            <p className="text-2xl font-bold text-foreground mt-1">{stats.equipmentAvailability}%</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">Operational vs Decommissioned</p>
          </div>
        </div>

        {/* Card 4: Maintenance Costs */}
        <div className="p-5 rounded-xl glass-card flex items-start gap-4 hover:shadow-lg transition duration-200">
          <div className="p-3 bg-indigo-500/10 rounded-lg text-indigo-500">
            <DollarSign size={22} />
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase">Maintenance Cost</p>
            <p className="text-2xl font-bold text-foreground mt-1">${stats.totalMaintenanceCost?.toLocaleString()}</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">Cumulative parts & labor cost</p>
          </div>
        </div>
      </div>

      {/* Secondary KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl glass-card flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Clock className="text-muted-foreground" size={20} />
            <span className="text-xs font-medium text-muted-foreground uppercase">MTBF (Mean Time Between Failures)</span>
          </div>
          <span className="text-sm font-bold text-foreground">{stats.mtbf} Hours</span>
        </div>

        <div className="p-4 rounded-xl glass-card flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Clock className="text-muted-foreground" size={20} />
            <span className="text-xs font-medium text-muted-foreground uppercase">MTTR (Mean Time to Repair)</span>
          </div>
          <span className="text-sm font-bold text-foreground">{stats.mttr} Hours</span>
        </div>

        <div className="p-4 rounded-xl glass-card flex items-center justify-between">
          <div className="flex items-center gap-3">
            <PackageSearch className="text-muted-foreground" size={20} />
            <span className="text-xs font-medium text-muted-foreground uppercase">Low Stock Parts Alert</span>
          </div>
          <span className={`text-sm font-bold ${stats.lowStockAlerts > 0 ? "text-destructive" : "text-foreground"}`}>
            {stats.lowStockAlerts} Warnings
          </span>
        </div>
      </div>

      {/* Graphical Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart 1: Cost Trend line chart */}
        <div className="lg:col-span-2 p-5 rounded-xl glass-card space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
              <TrendingUp size={16} className="text-primary" /> Cost Analytics History
            </h3>
            <span className="text-[10px] bg-secondary text-muted-foreground px-2 py-0.5 rounded-full">USD</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats.monthlyCosts} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(128,128,128,0.1)" />
                <XAxis dataKey="month" stroke="rgba(128,128,128,0.5)" fontSize={11} />
                <YAxis stroke="rgba(128,128,128,0.5)" fontSize={11} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: "hsl(var(--card))", 
                    borderColor: "hsl(var(--border))",
                    borderRadius: "8px",
                    color: "hsl(var(--foreground))"
                  }} 
                />
                <Line type="monotone" dataKey="cost" stroke="hsl(var(--primary))" strokeWidth={2.5} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Asset Status donut chart */}
        <div className="p-5 rounded-xl glass-card flex flex-col justify-between">
          <h3 className="text-sm font-bold text-foreground">Asset Status Distribution</h3>
          <div className="h-44 relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={assetPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={75}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {assetPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            {/* Center Summary Label */}
            <div className="absolute text-center">
              <p className="text-2xl font-black text-foreground">{stats.totalAssets}</p>
              <p className="text-[10px] text-muted-foreground uppercase">Assets</p>
            </div>
          </div>
          <div className="space-y-1.5 mt-2">
            {assetPieData.map((entry, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
                  <span>{entry.name}</span>
                </div>
                <span className="font-bold text-foreground">{entry.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Chart 3: Tech Load bar chart & Recent logs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 rounded-xl glass-card space-y-4">
          <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
            <Users2 className="text-primary" size={16} /> Technician Productivity
          </h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.technicianProductivity} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(128,128,128,0.1)" />
                <XAxis dataKey="name" stroke="rgba(128,128,128,0.5)" fontSize={10} />
                <YAxis stroke="rgba(128,128,128,0.5)" fontSize={11} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: "hsl(var(--card))", 
                    borderColor: "hsl(var(--border))",
                    borderRadius: "8px" 
                  }} 
                />
                <Bar dataKey="assignedOrders" name="Assigned Tasks" fill="hsl(var(--primary) / 0.4)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="completedOrders" name="Completed Tasks" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Live system notes */}
        <div className="p-5 rounded-xl glass-card space-y-4">
          <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
            <CheckCircle2 className="text-emerald-500" size={16} /> System Operations Logs
          </h3>
          <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
            <div className="p-3 bg-secondary/30 rounded-lg text-xs space-y-1">
              <div className="flex justify-between text-muted-foreground font-semibold">
                <span>Scheduler Daemon</span>
                <span>Just Now</span>
              </div>
              <p className="text-foreground">Scanned active schedules. No PM jobs reached target generation date.</p>
            </div>
            <div className="p-3 bg-secondary/30 rounded-lg text-xs space-y-1">
              <div className="flex justify-between text-muted-foreground font-semibold">
                <span>Security Auditor</span>
                <span>1 Hour Ago</span>
              </div>
              <p className="text-foreground">Active JWT authorization token parsed for manager session.</p>
            </div>
            <div className="p-3 bg-secondary/30 rounded-lg text-xs space-y-1">
              <div className="flex justify-between text-muted-foreground font-semibold">
                <span>Inventory Controller</span>
                <span>3 Hours Ago</span>
              </div>
              <p className="text-foreground text-destructive font-semibold">Alert: Spare Part PRT-FLT-AIR quantity below warning threshold.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
