"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  Eye,
  Download,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  generatePaymentReceipt,
  type PatientPayment,
  type PatientPaymentMethod,
  type PatientPaymentStatus,
  type PaymentReceipt,
} from "@/data/patient";
import { useSession } from "@/lib/auth-client";
import { fetchPatientPayments } from "@/lib/patient-api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/admin/status-badge";
import { AdminModal } from "@/components/admin/admin-modal";
import { ToastViewport, useToast } from "@/components/ui/toast";

const PAGE_SIZE = 4;

function escapePdfText(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function buildReceiptPdfBlob(receipt: PaymentReceipt): Blob {
  const lines = [
    "HealthHelp - Official Payment Receipt",
    "--------------------------------------------------",
    `Receipt Number   : ${receipt.receiptNumber}`,
    `Transaction ID   : ${receipt.transactionId}`,
    `Patient Name     : ${receipt.patientName}`,
    `Doctor Name      : ${receipt.doctorName}`,
    `Appointment ID   : ${receipt.appointmentId}`,
    `Consultation Date: ${receipt.consultationDate}`,
    `Payment Date     : ${receipt.paymentDate}`,
    `Payment Method   : ${receipt.paymentMethod}`,
    `Total Amount     : ${receipt.totalAmount} ${receipt.currency}`,
    `Payment Status   : ${receipt.paymentStatus}`,
    "--------------------------------------------------",
    "Thank you for choosing HealthHelp.",
  ];

  const textOps = lines
    .map(
      (line, idx) =>
        `BT /F1 ${idx === 0 ? 14 : 11} Tf 50 ${760 - idx * 22} Td (${escapePdfText(line)}) Tj ET`
    )
    .join("\n");

  const objects = [
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj",
    `4 0 obj << /Length ${textOps.length} >> stream\n${textOps}\nendstream endobj`,
    "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Courier >> endobj",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj + "\n";
  }
  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  return new Blob([pdf], { type: "application/pdf" });
}

export default function PatientPaymentsPage() {
  const { data: session } = useSession();
  const [payments, setPayments] = useState<PatientPayment[]>([]);

  useEffect(() => {
    const userId = session?.user?.id;
    if (!userId) return;
    let active = true;
    fetchPatientPayments(userId).then((data) => {
      if (active) setPayments(data);
    });
    return () => {
      active = false;
    };
  }, [session?.user?.id]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | PatientPaymentStatus
  >("all");
  const [methodFilter, setMethodFilter] = useState<
    "all" | PatientPaymentMethod
  >("all");
  const [dateFilter, setDateFilter] = useState("");
  const [page, setPage] = useState(1);
  const [selectedPay, setSelectedPay] = useState<PatientPayment | null>(null);
  const { toasts, toast, dismiss } = useToast();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return payments.filter((p) => {
      const matchesQuery =
        !q ||
        p.transactionId.toLowerCase().includes(q) ||
        p.doctorName.toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === "all" || p.paymentStatus === statusFilter;
      const matchesMethod =
        methodFilter === "all" || p.paymentMethod === methodFilter;
      const matchesDate = !dateFilter || p.transactionDate === dateFilter;
      return matchesQuery && matchesStatus && matchesMethod && matchesDate;
    });
  }, [payments, search, statusFilter, methodFilter, dateFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const handleDownloadReceipt = (payment: PatientPayment) => {
    if (payment.paymentStatus !== "Successful") return;
    // TODO: DATABASE INTEGRATION — Fetch verified receipt from GET /api/patient/payments/[id]/receipt
    const receipt = generatePaymentReceipt(payment);
    const blob = buildReceiptPdfBlob(receipt);
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${receipt.receiptNumber}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    toast({
      title: "Receipt Downloaded",
      description: `${receipt.receiptNumber}.pdf has been saved.`,
      variant: "success",
    });
  };

  const getStatusVariant = (status: PatientPaymentStatus) => {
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
        <h2 className="text-2xl font-bold tracking-tight">Payment History</h2>
        <p className="text-sm text-muted-foreground">
          Review your consultation payments and download PDF receipts for
          successful transactions.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute top-2.5 left-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search transaction ID or doctor..."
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
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as "all" | PatientPaymentStatus);
              setPage(1);
            }}
            className="h-9 rounded-md border border-input bg-background px-3 text-sm"
            aria-label="Filter by payment status"
          >
            <option value="all">All Statuses</option>
            <option value="Successful">Successful</option>
            <option value="Pending">Pending</option>
            <option value="Failed">Failed</option>
            <option value="Refunded">Refunded</option>
          </select>

          <select
            value={methodFilter}
            onChange={(e) => {
              setMethodFilter(e.target.value as "all" | PatientPaymentMethod);
              setPage(1);
            }}
            className="h-9 rounded-md border border-input bg-background px-3 text-sm"
            aria-label="Filter by payment method"
          >
            <option value="all">All Methods</option>
            <option value="SSLCommerz">SSLCommerz</option>
            <option value="Stripe">Stripe</option>
          </select>

          <Input
            type="date"
            value={dateFilter}
            onChange={(e) => {
              setDateFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 w-auto"
            aria-label="Filter by date"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Transaction ID</th>
                <th className="px-4 py-3 font-medium">Appointment</th>
                <th className="px-4 py-3 font-medium">Doctor</th>
                <th className="px-4 py-3 font-medium">Amount</th>
                <th className="px-4 py-3 font-medium">Method</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {paginated.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-10 text-center text-muted-foreground"
                  >
                    No payment records match your filters.
                  </td>
                </tr>
              ) : (
                paginated.map((pay) => (
                  <tr
                    key={pay.id}
                    className="transition-colors hover:bg-muted/30"
                  >
                    <td className="px-4 py-3.5 font-mono text-xs font-medium">
                      {pay.transactionId}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-muted-foreground">
                      {pay.appointmentId}
                    </td>
                    <td className="px-4 py-3.5 font-medium">
                      {pay.doctorName}
                    </td>
                    <td className="px-4 py-3.5 font-semibold">
                      ৳{pay.amount.toLocaleString()}
                    </td>
                    <td className="px-4 py-3.5 text-xs">{pay.paymentMethod}</td>
                    <td className="px-4 py-3.5 text-xs text-muted-foreground">
                      {pay.transactionDate}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge
                        label={pay.paymentStatus}
                        variant={getStatusVariant(pay.paymentStatus)}
                      />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setSelectedPay(pay)}
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </Button>
                        {pay.paymentStatus === "Successful" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDownloadReceipt(pay)}
                            title="Download PDF Receipt"
                          >
                            <Download className="mr-1 h-3.5 w-3.5" />
                            PDF
                          </Button>
                        )}
                      </div>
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
        open={Boolean(selectedPay)}
        onClose={() => setSelectedPay(null)}
        title={selectedPay?.transactionId ?? "Payment Details"}
        subtitle={
          selectedPay ? `Appointment: ${selectedPay.appointmentId}` : undefined
        }
        maxWidthClass="max-w-lg"
      >
        {selectedPay && (
          <div className="space-y-4">
            <div className="grid gap-3 rounded-lg border border-border bg-muted/30 p-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs text-muted-foreground">Doctor</p>
                <p className="font-medium">{selectedPay.doctorName}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Amount</p>
                <p className="font-semibold">
                  ৳{selectedPay.amount.toLocaleString()} ({selectedPay.currency})
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Payment Method</p>
                <p className="font-medium">{selectedPay.paymentMethod}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Payment Date</p>
                <p className="font-medium">{selectedPay.transactionDate}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">
                  Consultation Date
                </p>
                <p className="font-medium">{selectedPay.consultationDate}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Status</p>
                <StatusBadge
                  label={selectedPay.paymentStatus}
                  variant={getStatusVariant(selectedPay.paymentStatus)}
                />
              </div>
            </div>

            {selectedPay.paymentStatus === "Successful" && (
              <div className="flex justify-end">
                <Button
                  size="sm"
                  onClick={() => handleDownloadReceipt(selectedPay)}
                >
                  <Download className="mr-1.5 h-4 w-4" />
                  Download PDF Receipt
                </Button>
              </div>
            )}
          </div>
        )}
      </AdminModal>

      <ToastViewport toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
