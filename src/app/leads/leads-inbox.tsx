"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { LEAD_STATUSES, type LeadStatus } from "@/lib/business";

type Lead = {
  id: string;
  created_at: string;
  name: string;
  phone: string;
  city: string;
  service_type: string;
  message: string;
  status: LeadStatus;
  is_example: boolean;
};

function telHref(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return digits.length === 10 ? `tel:+1${digits}` : `tel:${digits}`;
}

function formatWhen(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
}

export function LeadsInbox() {
  const [ready, setReady] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [configured, setConfigured] = useState(true);
  const [localPreviewPasscode, setLocalPreviewPasscode] = useState<string | undefined>();
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState("");
  const [leads, setLeads] = useState<Lead[]>([]);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  async function refreshSession() {
    const response = await fetch("/api/leads/session", { cache: "no-store" });
    const data = (await response.json()) as {
      unlocked: boolean;
      configured: boolean;
      localPreviewPasscode?: string;
    };
    setUnlocked(data.unlocked);
    setConfigured(data.configured);
    setLocalPreviewPasscode(data.localPreviewPasscode);
    setReady(true);
    if (data.unlocked) {
      await loadLeads();
    }
  }

  async function loadLeads() {
    const response = await fetch("/api/leads", { cache: "no-store" });
    if (!response.ok) {
      setUnlocked(false);
      setLeads([]);
      return;
    }
    const data = (await response.json()) as { leads: Lead[] };
    setLeads(data.leads);
  }

  useEffect(() => {
    void refreshSession();
    // Initial lock check only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function unlock(event: FormEvent) {
    event.preventDefault();
    setError("");
    const response = await fetch("/api/leads/unlock", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ passcode }),
    });
    const data = (await response.json()) as { error?: string };
    if (!response.ok) {
      setError(data.error ?? "Could not unlock the inbox.");
      return;
    }
    setPasscode("");
    setUnlocked(true);
    await loadLeads();
  }

  async function logout() {
    await fetch("/api/leads/logout", { method: "POST" });
    setUnlocked(false);
    setLeads([]);
    await refreshSession();
  }

  async function updateStatus(id: string, status: LeadStatus) {
    const response = await fetch("/api/leads", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (!response.ok) return;
    const data = (await response.json()) as { lead: Lead };
    setLeads((current) => current.map((lead) => (lead.id === id ? data.lead : lead)));
  }

  async function clearExamples() {
    const response = await fetch("/api/leads?examples=1", { method: "DELETE" });
    if (!response.ok) return;
    setLeads((current) => current.filter((lead) => !lead.is_example));
  }

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return leads.filter((lead) => {
      if (statusFilter !== "All" && lead.status !== statusFilter) return false;
      if (!needle) return true;
      return [lead.name, lead.phone, lead.city, lead.service_type, lead.message, lead.status]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [leads, query, statusFilter]);

  const exampleCount = leads.filter((lead) => lead.is_example).length;

  if (!ready) {
    return (
      <div className="page">
        <header className="topbar">
          <div className="topbar-inner brand">
            <h1>AC Services leads</h1>
          </div>
        </header>
      </div>
    );
  }

  if (!unlocked) {
    return (
      <div className="page">
        <header className="topbar">
          <div className="topbar-inner brand">
            <div>
              <h1>AC Services leads</h1>
              <p>Owner inbox</p>
            </div>
            <Link href="/">Back to demo</Link>
          </div>
        </header>
        <div className="lock-card">
          <h2>Passcode required</h2>
          <p>
            {configured
              ? "Enter the owner passcode to open captured website leads."
              : "This inbox stays locked until LEADS_PASSCODE is configured."}
          </p>
          {localPreviewPasscode ? (
            <p className="preview-note">Local preview passcode: {localPreviewPasscode}</p>
          ) : null}
          <form onSubmit={unlock}>
            <input
              type="password"
              name="passcode"
              autoComplete="current-password"
              placeholder="Owner passcode"
              value={passcode}
              onChange={(event) => setPasscode(event.target.value)}
              disabled={!configured}
            />
            {error ? <div className="error">{error}</div> : null}
            <button type="submit" disabled={!configured}>
              Unlock inbox
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <header className="topbar">
        <div className="topbar-inner brand">
          <div>
            <h1>AC Services leads</h1>
            <p>{leads.length} captured {leads.length === 1 ? "lead" : "leads"}</p>
          </div>
          <div>
            <Link href="/">Demo</Link>
            {" · "}
            <button type="button" className="ghost" onClick={() => void logout()} style={{ color: "white", borderColor: "transparent" }}>
              Lock
            </button>
          </div>
        </div>
      </header>
      <main className="wrap inbox">
        <h2>Website leads inbox</h2>
        <div className="toolbar">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search name, phone, city, or message"
          />
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option>All</option>
            {LEAD_STATUSES.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
          <button type="button" className="secondary" onClick={() => void loadLeads()}>
            Refresh
          </button>
          <button type="button" onClick={() => void clearExamples()} disabled={exampleCount === 0}>
            Clear example leads
          </button>
        </div>
        <div className="lead-list">
          {visible.length === 0 ? <p>No leads match this filter.</p> : null}
          {visible.map((lead) => (
            <article className="lead-card" key={lead.id}>
              <header>
                <div>
                  <h3>
                    {lead.name} {lead.is_example ? <span className="badge">Example</span> : null}
                  </h3>
                  <div className="meta">{formatWhen(lead.created_at)}</div>
                </div>
                <select
                  value={lead.status}
                  onChange={(event) => void updateStatus(lead.id, event.target.value as LeadStatus)}
                  aria-label={`Status for ${lead.name}`}
                >
                  {LEAD_STATUSES.map((status) => (
                    <option key={status}>{status}</option>
                  ))}
                </select>
              </header>
              <p>
                <a className="phone-link" href={telHref(lead.phone)}>
                  {lead.phone}
                </a>
                {" · "}
                {lead.city}
                {" · "}
                {lead.service_type}
              </p>
              <p>{lead.message}</p>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
