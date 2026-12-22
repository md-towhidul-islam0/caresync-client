"use client";

import React, { useState } from "react";
import { Plus, Trash2, AlertCircle } from "lucide-react";
import { getDoctorSlots, type DoctorSlot, type SlotType } from "@/data/doctor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/admin/status-badge";

export default function DoctorSchedulePage() {
  // TODO: DATABASE INTEGRATION — Fetch slots from GET /api/doctor/schedule
  const [slots, setSlots] = useState<DoctorSlot[]>(() => getDoctorSlots());
  const [date, setDate] = useState("2026-12-24");
  const [startTime, setStartTime] = useState("10:00");
  const [endTime, setEndTime] = useState("10:30");
  const [type, setType] = useState<SlotType>("in_person");
  const [error, setError] = useState<string | null>(null);

  const handleAddSlot = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!date || !startTime || !endTime) {
      setError("Please select a date, start time, and end time.");
      return;
    }

    if (startTime >= endTime) {
      setError("End time must be after start time.");
      return;
    }

    // Collision validation: check overlapping time ranges on the same date
    const hasCollision = slots.some(
      (s) =>
        s.date === date &&
        startTime < s.endTime &&
        endTime > s.startTime
    );

    if (hasCollision) {
      setError(
        `Time collision detected on ${date} between ${startTime} and ${endTime}.`
      );
      return;
    }

    // TODO: DATABASE INTEGRATION
    // Collection: doctor_schedules
    // Endpoint: POST /api/doctor/schedule
    const newSlot: DoctorSlot = {
      id: `slot-${Date.now()}`,
      date,
      startTime,
      endTime,
      type,
      isAvailable: true,
    };

    setSlots((prev) => [...prev, newSlot]);
  };

  // TODO: DATABASE INTEGRATION — PATCH /api/doctor/schedule/[id]
  const handleToggleAvailability = (id: string) => {
    setSlots((prev) =>
      prev.map((s) =>
        s.id === id && !s.bookedBy
          ? { ...s, isAvailable: !s.isAvailable }
          : s
      )
    );
  };

  // TODO: DATABASE INTEGRATION — DELETE /api/doctor/schedule/[id]
  const handleDeleteSlot = (id: string) => {
    setSlots((prev) => prev.filter((s) => s.id !== id));
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">
          Manage Schedule &amp; Slots
        </h2>
        <p className="text-sm text-muted-foreground">
          Create consultation time slots with automatic overlap detection.
        </p>
      </div>

      {/* Add Slot Form */}
      <form
        onSubmit={handleAddSlot}
        className="rounded-xl border border-border bg-card p-5 shadow-xs"
      >
        <h3 className="mb-3 text-sm font-semibold">Add New Time Slot</h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="mb-1 block text-xs text-muted-foreground">
              Date
            </label>
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted-foreground">
              Start Time
            </label>
            <Input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted-foreground">
              End Time
            </label>
            <Input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted-foreground">
              Type
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as SlotType)}
              className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="in_person">In-Person</option>
              <option value="online">Online</option>
            </select>
          </div>
          <div className="flex items-end">
            <Button type="submit" className="w-full gap-1.5">
              <Plus className="h-4 w-4" />
              Add Slot
            </Button>
          </div>
        </div>

        {error && (
          <div className="mt-3 flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-400">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </form>

      {/* Slots Table */}
      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Time Window</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {slots.map((slot) => (
                <tr
                  key={slot.id}
                  className="transition-colors hover:bg-muted/30"
                >
                  <td className="px-4 py-3.5 font-medium">{slot.date}</td>
                  <td className="px-4 py-3.5 text-xs">
                    {slot.startTime} – {slot.endTime}
                  </td>
                  <td className="px-4 py-3.5 text-xs capitalize">
                    {slot.type.replace("_", " ")}
                  </td>
                  <td className="px-4 py-3.5">
                    {slot.bookedBy ? (
                      <StatusBadge
                        label={`Booked: ${slot.bookedBy}`}
                        variant="info"
                      />
                    ) : (
                      <StatusBadge
                        label={slot.isAvailable ? "Available" : "Blocked"}
                        variant={slot.isAvailable ? "success" : "neutral"}
                      />
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      {!slot.bookedBy && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleToggleAvailability(slot.id)}
                        >
                          {slot.isAvailable ? "Block" : "Unblock"}
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={Boolean(slot.bookedBy)}
                        onClick={() => handleDeleteSlot(slot.id)}
                        aria-label="Delete slot"
                      >
                        <Trash2 className="h-4 w-4 text-rose-600" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
