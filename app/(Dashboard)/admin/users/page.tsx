"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Search, Eye, Ban, RotateCcw } from "lucide-react";
import {
  type AdminUserRecord,
  type UserRole,
} from "@/data/admin";
import { API_BASE } from "@/lib/patient-api";
import { authFetch } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/admin/status-badge";
import { AdminModal } from "@/components/admin/admin-modal";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    async function loadUsers() {
      try {
        setIsLoading(true);
        const res = await authFetch(`${API_BASE}/api/v1/admin/users`, {
          signal: controller.signal,
        });
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) {
          setUsers(json.data);
        }
      } catch (err) {
        if ((err as { name?: string }).name === "AbortError") return;
      } finally {
        setIsLoading(false);
      }
    }
    loadUsers();
    return () => controller.abort();
  }, []);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | UserRole>("all");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "suspended"
  >("all");
  const [selectedUser, setSelectedUser] = useState<AdminUserRecord | null>(
    null
  );

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const matchesQuery =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.phone.toLowerCase().includes(q);
      const matchesRole = roleFilter === "all" || u.role === roleFilter;
      const matchesStatus =
        statusFilter === "all" || u.accountStatus === statusFilter;
      return matchesQuery && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  const handleRoleChange = async (id: string, role: UserRole) => {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, role } : u)));
    setSelectedUser((prev) => (prev && prev.id === id ? { ...prev, role } : prev));
    try {
      await authFetch(`${API_BASE}/api/v1/admin/users/${id}/role`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
    } catch {
      // ignore network error
    }
  };

  const handleToggleStatus = async (id: string) => {
    const target = users.find((u) => u.id === id);
    if (!target) return;
    const nextStatus = target.accountStatus === "active" ? "suspended" : "active";

    setUsers((prev) =>
      prev.map((u) =>
        u.id === id ? { ...u, accountStatus: nextStatus } : u
      )
    );
    setSelectedUser((prev) =>
      prev && prev.id === id ? { ...prev, accountStatus: nextStatus } : prev
    );
    try {
      await authFetch(`${API_BASE}/api/v1/admin/users/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accountStatus: nextStatus }),
      });
    } catch {
      // ignore network error
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">
          User &amp; Role Management
        </h2>
        <p className="text-sm text-muted-foreground">
          Manage registered patients, doctors/operators, and platform
          administrators.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-2.5 left-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search name, email, phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as "all" | UserRole)}
            className="h-9 rounded-md border border-input bg-background px-3 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            aria-label="Filter by role"
          >
            <option value="all" className="dark:bg-slate-900 dark:text-slate-100">
              All Roles
            </option>
            <option value="patient" className="dark:bg-slate-900 dark:text-slate-100">
              Patient
            </option>
            <option value="doctor" className="dark:bg-slate-900 dark:text-slate-100">
              Doctor / Operator
            </option>
            <option value="admin" className="dark:bg-slate-900 dark:text-slate-100">
              Admin
            </option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(
                e.target.value as "all" | "active" | "suspended"
              )
            }
            className="h-9 rounded-md border border-input bg-background px-3 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            aria-label="Filter by account status"
          >
            <option value="all" className="dark:bg-slate-900 dark:text-slate-100">
              All Statuses
            </option>
            <option value="active" className="dark:bg-slate-900 dark:text-slate-100">
              Active
            </option>
            <option value="suspended" className="dark:bg-slate-900 dark:text-slate-100">
              Suspended
            </option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">User</th>
                <th className="px-4 py-3 font-medium">Phone</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Registered</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-muted-foreground"
                  >
                    No users match your search criteria.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr
                    key={user.id}
                    className="transition-colors hover:bg-muted/30"
                  >
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium">{user.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {user.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-muted-foreground">
                      {user.phone}
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={user.role}
                        onChange={(e) =>
                          handleRoleChange(user.id, e.target.value as UserRole)
                        }
                        className="h-8 rounded-md border border-input bg-background px-2 text-xs font-medium capitalize dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                        aria-label={`Change role for ${user.name}`}
                      >
                        <option value="patient" className="dark:bg-slate-900 dark:text-slate-100">
                          Patient
                        </option>
                        <option value="doctor" className="dark:bg-slate-900 dark:text-slate-100">
                          Doctor / Operator
                        </option>
                        <option value="admin" className="dark:bg-slate-900 dark:text-slate-100">
                          Admin
                        </option>
                      </select>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-muted-foreground">
                      {user.registrationDate}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge
                        label={user.accountStatus}
                        variant={
                          user.accountStatus === "active" ? "success" : "danger"
                        }
                      />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setSelectedUser(user)}
                        >
                          <Eye className="mr-1 h-3.5 w-3.5" />
                          Details
                        </Button>
                        <Button
                          size="sm"
                          variant={
                            user.accountStatus === "active"
                              ? "outline"
                              : "default"
                          }
                          onClick={() => handleToggleStatus(user.id)}
                        >
                          {user.accountStatus === "active" ? (
                            <Ban className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
                          ) : (
                            <RotateCcw className="h-3.5 w-3.5" />
                          )}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Details Modal */}
      <AdminModal
        open={Boolean(selectedUser)}
        onClose={() => setSelectedUser(null)}
        title={selectedUser?.name ?? "User Details"}
        subtitle={selectedUser?.email}
        maxWidthClass="max-w-lg"
      >
        {selectedUser && (
          <div className="space-y-4">
            <div className="grid gap-3 rounded-lg border border-border bg-muted/30 p-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs text-muted-foreground">Phone</p>
                <p className="font-medium">{selectedUser.phone}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Role</p>
                <p className="font-medium capitalize">{selectedUser.role}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">
                  Registration Date
                </p>
                <p className="font-medium">{selectedUser.registrationDate}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Last Active</p>
                <p className="font-medium">{selectedUser.lastActive}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Appointments</p>
                <p className="font-medium">{selectedUser.appointmentsCount}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Account Status</p>
                <StatusBadge
                  label={selectedUser.accountStatus}
                  variant={
                    selectedUser.accountStatus === "active"
                      ? "success"
                      : "danger"
                  }
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-border pt-4">
              <Button
                size="sm"
                variant={
                  selectedUser.accountStatus === "active"
                    ? "destructive"
                    : "default"
                }
                onClick={() => handleToggleStatus(selectedUser.id)}
              >
                {selectedUser.accountStatus === "active"
                  ? "Suspend Account"
                  : "Reactivate Account"}
              </Button>
            </div>
          </div>
        )}
      </AdminModal>
    </div>
  );
}
