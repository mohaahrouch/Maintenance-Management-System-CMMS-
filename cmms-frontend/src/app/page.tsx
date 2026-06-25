"use client";

import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Login from "../components/Login";
import Dashboard from "../components/Dashboard";
import Assets from "../components/Assets";
import WorkOrders from "../components/WorkOrders";
import Preventive from "../components/Preventive";
import Inventory from "../components/Inventory";
import Technicians from "../components/Technicians";
import Portal from "../components/Portal";
import Reports from "../components/Reports";

export default function Home() {
  const [user, setUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
    const savedUser = localStorage.getItem("cmms_user");
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        setUser(parsed);
        // Set default tab based on role
        if (parsed.role === "REQUESTER") {
          setActiveTab("portal");
        }
      } catch (e) {
        localStorage.removeItem("cmms_user");
        localStorage.removeItem("cmms_token");
      }
    }
    // Apply saved dark mode preference
    if (localStorage.theme === "dark" || (!("theme" in localStorage) && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, []);

  const handleLoginSuccess = (userData: any) => {
    setUser(userData);
    if (userData.role === "REQUESTER") {
      setActiveTab("portal");
    } else {
      setActiveTab("dashboard");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("cmms_token");
    localStorage.removeItem("cmms_user");
    setUser(null);
    setActiveTab("dashboard");
  };

  // Prevent hydration mismatch
  if (!hydrated) return null;

  // Not authenticated → show login
  if (!user) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  const orgId = user.organizationId || 1;

  const renderPage = () => {
    switch (activeTab) {
      case "dashboard":   return <Dashboard organizationId={orgId} />;
      case "assets":      return <Assets organizationId={orgId} />;
      case "workorders":  return <WorkOrders organizationId={orgId} user={user} />;
      case "preventive":  return <Preventive organizationId={orgId} />;
      case "inventory":   return <Inventory organizationId={orgId} user={user} />;
      case "technicians": return <Technicians organizationId={orgId} />;
      case "portal":      return <Portal organizationId={orgId} user={user} />;
      case "reports":     return <Reports organizationId={orgId} />;
      default:            return <Dashboard organizationId={orgId} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar */}
      <Sidebar
        user={user}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onLogout={handleLogout}
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-h-screen overflow-x-hidden">
        {/* Topbar */}
        <header className="sticky top-0 z-30 bg-card/80 backdrop-blur-md border-b border-border px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="md:hidden p-1.5 rounded-lg hover:bg-secondary text-muted-foreground"
            >
              ☰
            </button>
            <h2 className="text-sm font-semibold text-muted-foreground capitalize">
              {activeTab.replace("-", " ")}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold text-foreground">{user.fullName}</p>
              <p className="text-[10px] text-muted-foreground uppercase">{user.role.replace("_", " ")}</p>
            </div>
            <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-sm">
              {user.fullName.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {/* Page Body */}
        <div className="flex-1 p-6">
          {renderPage()}
        </div>

        {/* Footer */}
        <footer className="border-t border-border px-6 py-3 text-[10px] text-muted-foreground flex items-center justify-between">
          <span>ApexCMMS Enterprise v1.0</span>
          <span>© 2026 All rights reserved</span>
        </footer>
      </main>
    </div>
  );
}
