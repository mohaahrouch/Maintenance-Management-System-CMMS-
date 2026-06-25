# ApexCMMS: Application Overview Report

> [!NOTE]
> This document outlines the core purpose, user roles, architecture, and feature set of the **ApexCMMS (Computerized Maintenance Management System)** application built during this project.

## 1. Primary Role & Purpose
ApexCMMS is an enterprise-grade web application designed to help manufacturing, logistics, and facilities organizations streamline their maintenance operations. The primary role of the app is to transition organizations from reactive maintenance (fixing things when they break) to **proactive and preventive maintenance**, thereby minimizing equipment downtime, extending asset lifespans, and optimizing repair costs.

It serves as a centralized hub for tracking equipment health, managing repair tickets, scheduling routine checkups, tracking spare parts, and analyzing workforce productivity.

---

## 2. User Roles & Workflows
The system implements Role-Based Access Control (RBAC) to ensure different personnel see only what is relevant to their job functions:

### 👤 Maintenance Manager (Admin)
The "control tower" of the application.
* **Role:** Oversees all maintenance operations, approves budgets, and plans long-term strategies.
* **Capabilities:** 
  * Add and manage physical assets (machines, vehicles, HVAC).
  * Approve incoming maintenance requests from operators.
  * Create, assign, and track Work Orders using a Kanban board.
  * Define recurring Preventive Maintenance (PM) schedules.
  * Monitor spare parts inventory and order thresholds.
  * Generate and export performance reports (PDF/Excel).

### 🔧 Technician
The boots on the ground performing the actual repair work.
* **Role:** Executes assigned maintenance tasks efficiently.
* **Capabilities:**
  * View personal workload and assigned Work Orders.
  * Change status of tasks (New → In Progress → Completed).
  * Log actual hours spent on repairs.
  * Record spare parts consumed during a fix.
  * Add diagnostic comments to Work Orders.

### 🏭 Requester (Machine Operator)
The eyes and ears of the factory floor.
* **Role:** Reports issues as soon as they occur.
* **Capabilities:**
  * Submit maintenance tickets (e.g., "Forklift is leaking hydraulic fluid").
  * Tag the priority level and affected asset.
  * Track the approval and completion status of their own requests.

### 👑 Super Administrator
* **Role:** IT and system oversight.
* **Capabilities:** Manages cross-organizational data, provisions new manager accounts, and monitors system-wide health and database integrity.

---

## 3. Core Modules & Features

| Module | Description | Key Capabilities |
| :--- | :--- | :--- |
| **Dashboard** | High-level analytics | Live KPIs for Active Work Orders, critical downtime alerts, 30-day performance trends, and technician workload distribution. |
| **Asset Registry** | Equipment database | Tracks purchase dates, warranties, locations, financial values, and parent-child subsystem relationships (e.g., a motor inside a CNC machine). |
| **Work Orders** | Task execution | Kanban-style drag-and-drop board. Tracks estimated vs. actual repair hours, total costs, and parts consumed. |
| **Preventive Maintenance** | Automated scheduling | Cron-like schedules (Weekly, Monthly, Yearly) that automatically generate new Work Orders to prevent catastrophic failures. |
| **Inventory** | Spare parts tracking | Real-time stock counts, unit valuations, and automated **Low-Stock Alerts** when parts fall below minimum thresholds. |
| **Request Portal** | Ticketing system | A streamlined form for operators to request help, combined with a manager approval workflow that converts approved tickets directly into actionable Work Orders. |

---

## 4. Technology Stack & Architecture
The application is built using a modern, decoupled **Monorepo** architecture ensuring scalability, security, and high performance.

### Frontend (Client-Side)
* **Framework:** Next.js 15 (App Router) with React 19.
* **Language:** TypeScript for type-safe code.
* **Styling:** Tailwind CSS with a custom "Glassmorphism" design system and dark mode support.
* **Icons & Charts:** Lucide React (Icons) and Recharts (Data Visualization).

### Backend (Server-Side)
* **Framework:** Spring Boot 3.3
* **Language:** Java 21
* **Database:** H2 In-Memory Database (configured with native `IDENTITY` generation, making it an easy swap to PostgreSQL for production).
* **Security:** Stateless JSON Web Tokens (JWT) with BCrypt password hashing.
* **Data Access:** Spring Data JPA / Hibernate ORM.

> [!TIP]
> **Production Readiness:** While currently using an H2 database for rapid local development and testing, the application schema is fully ANSI SQL compliant. Moving to production only requires swapping the JDBC URL in `application.properties` to a PostgreSQL instance.
