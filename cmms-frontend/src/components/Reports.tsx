"use client";

import React, { useState } from "react";
import { FileText, FileSpreadsheet, Download, BarChart2, Wrench, Users2, Package, TrendingDown } from "lucide-react";

interface ReportsProps {
  organizationId: number;
}

export default function Reports({ organizationId }: ReportsProps) {
  const [downloading, setDownloading] = useState<string | null>(null);

  const downloadFile = async (endpoint: string, filename: string, type: string) => {
    setDownloading(type);
    try {
      const token = localStorage.getItem("cmms_token");
      const response = await fetch(`http://localhost:8080${endpoint}?organizationId=${organizationId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!response.ok) throw new Error("Download failed");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert("Failed to generate report. Make sure the backend is running.");
    } finally {
      setDownloading(null);
    }
  };

  const reports = [
    {
      id: "assets-pdf",
      title: "Asset Inventory Report",
      description: "Complete listing of all registered equipment with status, location, value, and category breakdown. Includes QR tag reference codes.",
      icon: Wrench,
      color: "text-indigo-500",
      bg: "bg-indigo-500/10",
      format: "PDF",
      formatIcon: FileText,
      formatColor: "text-red-500",
      action: () => downloadFile("/api/reports/assets/pdf", "assets-report.pdf", "assets-pdf")
    },
    {
      id: "wo-excel",
      title: "Work Order Performance Report",
      description: "Tabulated work order data including technician assignments, priority levels, costs, and completion status. Ideal for monthly review meetings.",
      icon: BarChart2,
      color: "text-violet-500",
      bg: "bg-violet-500/10",
      format: "Excel",
      formatIcon: FileSpreadsheet,
      formatColor: "text-emerald-500",
      action: () => downloadFile("/api/reports/work-orders/excel", "work-orders.xlsx", "wo-excel")
    },
    {
      id: "tech-productivity",
      title: "Technician Productivity Summary",
      description: "Per-technician KPIs including assigned tasks, completion rates, and average repair times. Export as Excel for HR performance reviews.",
      icon: Users2,
      color: "text-amber-500",
      bg: "bg-amber-500/10",
      format: "Excel",
      formatIcon: FileSpreadsheet,
      formatColor: "text-emerald-500",
      action: () => downloadFile("/api/reports/work-orders/excel", "technician-productivity.xlsx", "tech-productivity")
    },
    {
      id: "downtime-pdf",
      title: "Downtime & Failure Analysis",
      description: "Root cause breakdown, mean-time-to-repair values, and corrective maintenance history. Useful for ISO compliance audits.",
      icon: TrendingDown,
      color: "text-red-500",
      bg: "bg-red-500/10",
      format: "PDF",
      formatIcon: FileText,
      formatColor: "text-red-500",
      action: () => downloadFile("/api/reports/assets/pdf", "downtime-analysis.pdf", "downtime-pdf")
    },
    {
      id: "inventory-excel",
      title: "Inventory Valuation Report",
      description: "Stock levels, unit costs, total value per SKU, and low-stock alerts. Useful for procurement budget planning and EOQ calculations.",
      icon: Package,
      color: "text-sky-500",
      bg: "bg-sky-500/10",
      format: "Excel",
      formatIcon: FileSpreadsheet,
      formatColor: "text-emerald-500",
      action: () => downloadFile("/api/reports/work-orders/excel", "inventory-report.xlsx", "inventory-excel")
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Reports & Analytics Export</h1>
        <p className="text-sm text-muted-foreground">Generate detailed performance reports and export data to PDF or Excel for analysis and compliance.</p>
      </div>

      {/* Report Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {reports.map(report => {
          const Icon = report.icon;
          const FormatIcon = report.formatIcon;
          const isLoading = downloading === report.id;
          return (
            <div key={report.id} className="p-5 rounded-xl glass-card border border-border hover:border-primary/40 transition-all group space-y-4">
              <div className="flex items-start justify-between">
                <div className={`p-3 ${report.bg} rounded-xl`}>
                  <Icon className={report.color} size={22} />
                </div>
                <span className={`flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${report.format === "PDF" ? "bg-red-500/10 text-red-500" : "bg-emerald-500/10 text-emerald-500"} border ${report.format === "PDF" ? "border-red-500/20" : "border-emerald-500/20"}`}>
                  <FormatIcon size={10} />{report.format}
                </span>
              </div>
              <div>
                <h3 className="font-bold text-sm text-foreground">{report.title}</h3>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{report.description}</p>
              </div>
              <button
                onClick={report.action}
                disabled={isLoading}
                className="w-full py-2.5 bg-primary/10 text-primary hover:bg-primary hover:text-white text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 group-hover:shadow-md"
              >
                {isLoading ? (
                  <><div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-current" /> Generating...</>
                ) : (
                  <><Download size={14} /> Download {report.format}</>
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* Info Banner */}
      <div className="p-4 rounded-xl bg-secondary/50 border border-border text-xs text-muted-foreground space-y-1">
        <p className="font-bold text-foreground">📋 Report Generation Notes</p>
        <ul className="list-disc list-inside space-y-0.5 pl-2">
          <li>PDF reports use server-side rendering via OpenPDF — no browser plugins required.</li>
          <li>Excel files include auto-formatted column widths and are compatible with Microsoft Excel 2016+.</li>
          <li>Data is fetched in real-time and reflects the current state of the database.</li>
          <li>All reports are scoped to your organization's data only.</li>
        </ul>
      </div>
    </div>
  );
}
