"use client";

import React from "react";
import { 
  LayoutDashboard, 
  Wrench, 
  ClipboardList, 
  CalendarRange, 
  Package, 
  Users2, 
  FileText, 
  FileCheck2, 
  Building2, 
  LogOut, 
  Sun, 
  Moon, 
  Menu, 
  ChevronLeft 
} from "lucide-react";

interface SidebarProps {
  user: {
    fullName: string;
    role: string;
    username: string;
  };
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
}

export default function Sidebar({ user, activeTab, setActiveTab, onLogout, collapsed, setCollapsed }: SidebarProps) {
  const [darkMode, setDarkMode] = React.useState(true);

  React.useEffect(() => {
    // Sync with system default or local storage on mount
    const isDark = document.documentElement.classList.contains("dark") || 
                   (!("theme" in localStorage) && window.matchMedia("(prefers-color-scheme: dark)").matches) || 
                   localStorage.theme === "dark";
    if (isDark) {
      document.documentElement.classList.add("dark");
      setDarkMode(true);
    } else {
      document.documentElement.classList.remove("dark");
      setDarkMode(false);
    }
  }, []);

  const toggleDarkMode = () => {
    if (darkMode) {
      document.documentElement.classList.remove("dark");
      localStorage.theme = "light";
      setDarkMode(false);
    } else {
      document.documentElement.classList.add("dark");
      localStorage.theme = "dark";
      setDarkMode(true);
    }
  };

  const getMenuByRole = () => {
    const role = user.role;
    const menu = [];

    if (role === "SUPER_ADMIN") {
      menu.push({ id: "dashboard", label: "Dashboard", icon: LayoutDashboard });
      menu.push({ id: "admin", label: "Super Admin", icon: Building2 });
      return menu;
    }

    if (role === "REQUESTER") {
      menu.push({ id: "portal", label: "Requests Portal", icon: FileCheck2 });
      return menu;
    }

    // MANAGER or TECHNICIAN
    menu.push({ id: "dashboard", label: "Dashboard", icon: LayoutDashboard });
    menu.push({ id: "assets", label: "Assets", icon: Wrench });
    menu.push({ id: "workorders", label: "Work Orders", icon: ClipboardList });

    if (role === "MAINTENANCE_MANAGER") {
      menu.push({ id: "preventive", label: "Preventive", icon: CalendarRange });
      menu.push({ id: "inventory", label: "Spare Parts", icon: Package });
      menu.push({ id: "technicians", label: "Technicians", icon: Users2 });
      menu.push({ id: "portal", label: "Portal Requests", icon: FileCheck2 });
      menu.push({ id: "reports", label: "Reports", icon: FileText });
    }

    return menu;
  };

  const menuItems = getMenuByRole();

  return (
    <aside 
      className={`h-screen sticky top-0 bg-card border-r border-border flex flex-col justify-between transition-all duration-300 ${
        collapsed ? "w-16" : "w-64"
      }`}
    >
      {/* Header */}
      <div>
        <div className="p-4 flex items-center justify-between border-b border-border">
          {!collapsed && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-bold text-lg glow-primary">
                C
              </div>
              <span className="font-bold text-lg tracking-wider text-foreground">ApexCMMS</span>
            </div>
          )}
          {collapsed && (
            <div className="w-8 h-8 mx-auto rounded-lg bg-primary flex items-center justify-center text-white font-bold text-lg glow-primary">
              C
            </div>
          )}
          <button 
            onClick={() => setCollapsed(!collapsed)}
            className="hidden md:block p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground"
          >
            {collapsed ? <Menu size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>

        {/* Navigation List */}
        <nav className="p-3 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 p-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive 
                    ? "bg-primary text-primary-foreground glow-primary" 
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                <Icon size={18} />
                {!collapsed && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Controls & User profile */}
      <div className="p-3 border-t border-border space-y-2">
        <button
          onClick={toggleDarkMode}
          className="w-full flex items-center gap-3 p-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
        >
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          {!collapsed && <span>{darkMode ? "Light Mode" : "Dark Mode"}</span>}
        </button>

        <div className={`flex items-center gap-3 p-2 rounded-lg bg-secondary/50 ${collapsed ? "justify-center" : ""}`}>
          <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-sm">
            {user.fullName.charAt(0).toUpperCase()}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-foreground truncate">{user.fullName}</p>
              <p className="text-[10px] text-muted-foreground truncate uppercase">{user.role.replace("_", " ")}</p>
            </div>
          )}
        </div>

        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 p-2.5 rounded-lg text-sm font-medium text-destructive hover:bg-destructive/10"
        >
          <LogOut size={18} />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}
