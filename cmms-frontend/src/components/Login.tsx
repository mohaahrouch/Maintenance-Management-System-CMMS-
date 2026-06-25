"use client";

import React, { useState } from "react";
import { Wrench, ShieldAlert } from "lucide-react";

interface LoginProps {
  onLoginSuccess: (userData: any) => void;
}

export default function Login({ onLoginSuccess }: LoginProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [orgCode, setOrgCode] = useState("APEX"); // default seed org
  const [role, setRole] = useState("MAINTENANCE_MANAGER");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const url = isRegister ? "/api/auth/register" : "/api/auth/login";
    const body = isRegister 
      ? { username, email, password, fullName, phone, organizationCode: orgCode, role }
      : { username, password };

    try {
      const response = await fetch(`http://localhost:8080${url}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || "Authentication failed. Try again.");
      }

      if (isRegister) {
        // Automatically switch to login upon successful registration
        setIsRegister(false);
        setPassword("");
        setError("Account created successfully! Please sign in.");
      } else {
        const data = await response.json();
        localStorage.setItem("cmms_token", data.token);
        localStorage.setItem("cmms_user", JSON.stringify(data));
        onLoginSuccess(data);
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 p-8 rounded-2xl glass-card relative overflow-hidden">
        {/* Decorative ambient gradients */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-indigo-500/15 rounded-full blur-3xl" />

        <div className="relative text-center">
          <div className="mx-auto w-12 h-12 bg-primary flex items-center justify-center rounded-xl text-white glow-primary mb-4">
            <Wrench size={24} />
          </div>
          <h2 className="text-3xl font-extrabold text-foreground tracking-tight">
            {isRegister ? "Create your Account" : "Sign in to CMMS"}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {isRegister 
              ? "Register a new organization and user account" 
              : "Access your dashboard and work orders"}
          </p>
        </div>

        {error && (
          <div className={`p-4 rounded-xl flex items-start gap-3 border text-sm relative z-10 ${
            error.includes("successfully") 
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-500" 
              : "bg-destructive/10 border-destructive/30 text-destructive"
          }`}>
            <ShieldAlert className="shrink-0 mt-0.5" size={16} />
            <span>{error}</span>
          </div>
        )}

        <form className="mt-8 space-y-4 relative z-10" onSubmit={handleSubmit}>
          {isRegister && (
            <>
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="John Doe"
                  className="w-full px-3 py-2 border border-border bg-card rounded-lg text-foreground focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full px-3 py-2 border border-border bg-card rounded-lg text-foreground focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 0199"
                    className="w-full px-3 py-2 border border-border bg-card rounded-lg text-foreground focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">Organization Code</label>
                  <input
                    type="text"
                    required
                    value={orgCode}
                    onChange={(e) => setOrgCode(e.target.value)}
                    placeholder="APEX"
                    className="w-full px-3 py-2 border border-border bg-card rounded-lg text-foreground focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">System Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-3 py-2 border border-border bg-card rounded-lg text-foreground focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-sm"
                >
                  <option value="MAINTENANCE_MANAGER">Maintenance Manager</option>
                  <option value="TECHNICIAN">Technician</option>
                  <option value="REQUESTER">Requester (Submit tickets)</option>
                  <option value="SUPER_ADMIN">Super Administrator</option>
                </select>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">Username</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="username"
              className="w-full px-3 py-2 border border-border bg-card rounded-lg text-foreground focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3 py-2 border border-border bg-card rounded-lg text-foreground focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 bg-primary text-white text-sm font-semibold rounded-lg shadow-md hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 transition-all glow-primary flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {loading ? "Authenticating..." : isRegister ? "Create Account" : "Sign In"}
          </button>
        </form>

        <div className="relative text-center mt-6 z-10">
          <button
            onClick={() => {
              setIsRegister(!isRegister);
              setError("");
            }}
            className="text-xs text-primary hover:underline font-medium focus:outline-none cursor-pointer"
          >
            {isRegister 
              ? "Already have an account? Sign in here" 
              : "Need a new account? Register organization here"}
          </button>
        </div>
      </div>
    </div>
  );
}
