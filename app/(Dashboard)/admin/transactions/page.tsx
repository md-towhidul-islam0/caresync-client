"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Search, Eye, ChevronLeft, ChevronRight } from "lucide-react";
import {
  type AdminTransactionRecord,
  type PaymentMethod,
  type PaymentStatus,
} from "@/data/admin";
import { API_BASE } from "@/lib/patient-api";
import { authFetch } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/admin/status-badge";
import { AdminModal } from "@/components/admin/admin-modal";

const PAGE_SIZE = 4;

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState<AdminTransactionRecord[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    async function loadTransactions() {
      try {
        const res = await authFetch(`${API_BASE}/api/v1/admin/transactions`, {
          signal: controller.signal,
        });
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) {
          setTransactions(json.data);
        }
      } catch (err) {
        if ((err as { name?: string }).name === "AbortError") return;
      }
    }
    loadTransactions();
    return () => controller.abort();
  }, []);
  const [search, setSearch] = useState("");
  const [methodFilter, setMethodFilter] = useState<"all" | PaymentMethod>(
    "all"
  );
  const [statusFilter, setStatusFilter] = useState<"all" | PaymentStatus>(
    "all"
  );
  const [dateFilter, setDateFilter] = useState("");
  const [page, setPage] = useState(1);
  const [selectedTx, setSelectedTx] = useState<AdminTransactionRecord | null>(
    null
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((tx) => {
      const matchesQuery =
        !q ||
        tx.transactionId.toLowerCase().includes(q) ||
        tx.patient.name.toLowerCase().includes(q) ||
        tx.appointment.doctorName.toLowerCase().includes(q);
      const matchesMethod =
        methodFilter === "all" || tx.paymentMethod === methodFilter;
      const matchesStatus =
        statusFilter === "all" || tx.paymentStatus === statusFilter;
      const matchesDate = !dateFilter || tx.transactionDate === dateFilter;
      return matchesQuery && matchesMethod && matchesStatus && matchesDate;
    });
  }, [transactions, search, methodFilter, statusFilter, dateFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const getStatusVariant = (status: PaymentStatus) => {
    switch (status) {
      case "Successful":
        return "success";
      case "Pending":
        return "warning";
      case "Failed":
        return "danger";
      case "Refunded":
        return "neutral";
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Transaction Audit</h2>
        <p className="text-sm text-muted-foreground">
          Monitor consultation payments across SSLCommerz and Stripe
          (read-only administrative audit).
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute top-2.5 left-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search ID, patient, doctor..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-8"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={methodFilter}
            onChange={(e) => {
              setMethodFilter(e.target.value as "all" | PaymentMethod);
              setPage(1);
            }}
            className="h-9 rounded-md border border-input bg-background px-3 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            aria-label="Filter by payment method"
          >
            <option value="all" className="dark:bg-slate-900 dark:text-slate-100">
              All Gateways
            </option>
            <option value="SSLCommerz" className="dark:bg-slate-900 dark:text-slate-100">
              SSLCommerz
            </option>
            <option value="Stripe" className="dark:bg-slate-900 dark:text-slate-100">
              Stripe
            </option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as "all" | PaymentStatus);
              setPage(1);
            }}
            className="h-9 rounded-md border border-input bg-background px-3 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            aria-label="Filter by payment status"
          >
            <option value="all" className="dark:bg-slate-900 dark:text-slate-100">
              All Statuses
            </option>
            <option value="Successful" className="dark:bg-slate-900 dark:text-slate-100">
              Successful
            </option>
            <option value="Pending" className="dark:bg-slate-900 dark:text-slate-100">
              Pending
            </option>
            <option value="Failed" className="dark:bg-slate-900 dark:text-slate-100">
              Failed
            </option>
            <option value="Refunded" className="dark:bg-slate-900 dark:text-slate-100">
              Refunded
            </option>
          </select>

          <Input
            type="date"
            value={dateFilter}
            onChange={(e) => {
              setDateFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 w-auto"
            aria-label="Filter by transaction date"
          />
        </div>
      </div>

      {/* Transactions Table */}
      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Transaction ID</th>
                <th className="px-4 py-3 font-medium">Patient</th>
                <th className="px-4 py-3 font-medium">Appointment</th>
                <th className="px-4 py-3 font-medium">Amount</th>
                <th className="px-4 py-3 font-medium">Method</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 text-right font-medium">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {paginated.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-10 text-center text-muted-foreground"
                  >
                    No transactions match your filters.
                  </td>
                </tr>
              ) : (
                paginated.map((tx) => (
                  <tr
                    key={tx.id}
                    className="transition-colors hover:bg-muted/30"
                  >
                    <td className="px-4 py-3.5 font-mono text-xs font-medium">
                      {tx.transactionId}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium">{tx.patient.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {tx.patient.email}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium">
                        {tx.appointment.doctorName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {tx.appointment.specialty}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 font-semibold">
                      ৳{tx.amount.toLocaleString()}
                    </td>
                    <td className="px-4 py-3.5 text-xs">{tx.paymentMethod}</td>
                    <td className="px-4 py-3.5">
                      <StatusBadge
                        label={tx.paymentStatus}
                        variant={getStatusVariant(tx.paymentStatus)}
                      />
                    </td>
                    <td className="px-4 py-3.5 text-xs text-muted-foreground">
                      {tx.transactionDate}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedTx(tx)}
                      >
                        <Eye className="mr-1 h-3.5 w-3.5" />
                        View
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs text-muted-foreground">
          <span>
            Page {currentPage} of {totalPages} ({filtered.length} records)
          </span>
          <div className="flex items-center gap-1.5">
            <Button
              size="sm"
              variant="outline"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Transaction Details Modal */}
      <AdminModal
        open={Boolean(selectedTx)}
        onClose={() => setSelectedTx(null)}
        title={selectedTx?.transactionId ?? "Transaction Details"}
        subtitle={
          selectedTx
            ? `Gateway Ref: ${selectedTx.gatewayReference}`
            : undefined
        }
        maxWidthClass="max-w-lg"
      >
        {selectedTx && (
          <div className="grid gap-3 rounded-lg border border-border bg-muted/30 p-4 text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs text-muted-foreground">Patient</p>
              <p className="font-medium">{selectedTx.patient.name}</p>
              <p className="text-xs text-muted-foreground">
                {selectedTx.patient.phone}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Doctor</p>
              <p className="font-medium">
                {selectedTx.appointment.doctorName}
              </p>
              <p className="text-xs text-muted-foreground">
                {selectedTx.appointment.specialty}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Scheduled</p>
              <p className="font-medium">
                {selectedTx.appointment.scheduledDate}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Amount</p>
              <p className="font-semibold">
                ৳{selectedTx.amount.toLocaleString()} ({selectedTx.currency})
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Payment Method</p>
              <p className="font-medium">{selectedTx.paymentMethod}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Status</p>
              <StatusBadge
                label={selectedTx.paymentStatus}
                variant={getStatusVariant(selectedTx.paymentStatus)}
              />
            </div>
          </div>
        )}
      </AdminModal>
    </div>
  );
}
