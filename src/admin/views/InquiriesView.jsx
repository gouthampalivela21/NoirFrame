import React, { useState } from "react";
import { useStudioAdmin, formatINR } from "../context/StudioAdminContext.jsx";
import AdminLoadingSkeleton from "../components/AdminLoadingSkeleton.jsx";
import AdminEmptyState from "../components/AdminEmptyState.jsx";
import DestructiveActionModal from "../components/DestructiveActionModal.jsx";
import { CATEGORIES_CONFIG } from "../../data/bookingQuestions.js";
import { ExternalLink, Trash2, Inbox, X } from "lucide-react";

function getQuestionLabel(category, key) {
  const config = CATEGORIES_CONFIG[String(category || "").toLowerCase()];
  return config?.questions?.find((question) => question.id === key)?.label ||
    String(key).replace(/([A-Z])/g, " $1").replace(/[_-]/g, " ").replace(/^./, (letter) => letter.toUpperCase());
}

function formatBriefValue(value) {
  if (Array.isArray(value)) return value.filter(Boolean).join(", ");
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (value && typeof value === "object") return Object.entries(value).map(([key, item]) => `${getQuestionLabel("", key)}: ${formatBriefValue(item)}`).join(" · ");
  return String(value ?? "").trim();
}

function formatInquiryBudget(value) {
  const amount = Number(value) || 0;
  return amount > 0 ? formatINR(amount) : "Not specified";
}

function getLegacyBriefEntries(message) {
  const section = String(message || "").split(/---\s*Creative Brief Details\s*---/i)[1] || "";
  return section.split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !/^Reference Notes:|^Additional Notes:/i.test(line))
    .map((line) => {
      const splitAt = line.indexOf(":");
      return splitAt > 0 ? [line.slice(0, splitAt).trim(), line.slice(splitAt + 1).trim()] : ["Brief detail", line];
    })
    .filter(([, value]) => value);
}

export default function InquiriesView() {
  const {
    inquiries,
    inquiryStatusFilter,
    setInquiryStatusFilter,
    inquiryCategoryFilter,
    setInquiryCategoryFilter,
    updateInquiryStatus,
    deleteInquiry,
    convertInquiryToProject,
    isLoading,
  } = useStudioAdmin();

  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [selectedInquiry, setSelectedInquiry] = useState(null);

  const filtered = inquiries.filter((inq) => {
    if (inquiryStatusFilter !== "All" && inq.status !== inquiryStatusFilter) return false;
    if (inquiryCategoryFilter !== "All" && inq.category !== inquiryCategoryFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        (inq.clientName || "").toLowerCase().includes(q) ||
        (inq.email || "").toLowerCase().includes(q) ||
        (inq.category || "").toLowerCase().includes(q) ||
        (inq.location || "").toLowerCase().includes(q) ||
        (inq.message && inq.message.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      <div>
        <div className="studio-eyebrow" style={{ marginBottom: "6px" }}>PIPELINE & BRIEFS</div>
        <h1 className="studio-serif" style={{ fontSize: "28px", color: "var(--studio-text-primary)", margin: 0 }}>
          Client Booking Inquiries
        </h1>
        <p style={{ fontSize: "13.5px", color: "var(--studio-text-muted)", margin: "4px 0 0 0" }}>
          Review incoming creative briefs, update inquiry status, and convert leads into active commissions.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="studio-card" style={{ padding: "16px 20px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "14px" }}>
          {/* Status Pills */}
          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
            {["All", "New", "In progress", "Responded", "Closed"].map((st) => (
              <button
                key={st}
                type="button"
                className={`studio-btn-sm ${inquiryStatusFilter === st ? "studio-btn-primary" : "studio-btn-secondary"}`}
                onClick={() => setInquiryStatusFilter(st)}
              >
                {st} {st === "All" ? `(${inquiries.length})` : `(${inquiries.filter((i) => i.status === st).length})`}
              </button>
            ))}
          </div>

          {/* Category Dropdown & Search */}
          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            <span style={{ fontSize: "12px", color: "var(--studio-text-muted)" }}>Category:</span>
            <select
              className="studio-select studio-btn-sm"
              style={{ width: "auto" }}
              value={inquiryCategoryFilter}
              onChange={(e) => setInquiryCategoryFilter(e.target.value)}
            >
              <option value="All">All Categories</option>
              <option value="Portraits">Portraits</option>
              <option value="Couples">Couples</option>
              <option value="Events">Events</option>
              <option value="Brands">Brands</option>
              <option value="Commercial">Commercial</option>
              <option value="Editorial">Editorial</option>
            </select>

            <div style={{ position: "relative" }}>
              <input
                type="text"
                className="studio-input studio-btn-sm"
                style={{ width: "220px", paddingLeft: "12px" }}
                placeholder="Search inquiries..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Inquiries Table or Empty / Loading States */}
      <div className="studio-card">
        {isLoading ? (
          <AdminLoadingSkeleton rows={4} />
        ) : filtered.length === 0 ? (
          <AdminEmptyState
            icon={Inbox}
            title={inquiries.length === 0 ? "No inquiries yet" : "No matching inquiries"}
            description={
              inquiries.length === 0
                ? "Incoming creative briefs submitted through the booking experience will appear here in real time."
                : "No inquiries matched the active filters or search terms."
            }
          />
        ) : (
          <div className="studio-table-container">
            <table className="studio-table">
              <thead>
                <tr>
                  <th>Patron / Contact</th>
                  <th>Category</th>
                  <th>Location & Timeframe</th>
                  <th>Estimated Budget</th>
                  <th>Status</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id} onClick={() => setSelectedInquiry(item)} onKeyDown={(event) => { if (event.target.closest("button, select, a, input")) return; if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setSelectedInquiry(item); } }} tabIndex={0} aria-label={`Open inquiry from ${item.clientName || "client"}`} style={{ cursor: "pointer" }}>
                    <td>
                      <button type="button" onClick={(event) => { event.stopPropagation(); setSelectedInquiry(item); }} style={{ padding: 0, border: 0, background: "transparent", font: "inherit", fontWeight: 650, color: "var(--studio-text-primary)", textAlign: "left", cursor: "pointer" }} aria-label={`View inquiry from ${item.clientName || "client"}`}>{item.clientName}</button>
                      <div style={{ fontSize: "11.5px", color: "var(--studio-text-muted)", marginTop: "2px" }}>
                        {item.email}
                      </div>
                      {item.phone && (
                        <div style={{ fontSize: "11px", color: "var(--studio-text-muted)" }}>
                          {item.phone}
                        </div>
                      )}
                    </td>

                    <td>
                      <span className="studio-badge studio-badge-subtle">{item.category}</span>
                    </td>

                    <td>
                      <div style={{ fontSize: "12.5px", color: "var(--studio-text-secondary)" }}>{item.location}</div>
                      <div style={{ fontSize: "11px", color: "var(--studio-text-muted)" }}>{item.timeframe}</div>
                    </td>

                    <td>
                      <span className="studio-mono" style={{ fontSize: "13.5px", fontWeight: "600", color: "var(--studio-text-primary)" }}>
                        {formatInquiryBudget(item.budget)}
                      </span>
                    </td>

                    <td>
                      <select
                        className="studio-select"
                        style={{ fontSize: "11.5px", padding: "4px 8px", width: "auto" }}
                        value={item.status}
                        onClick={(event) => event.stopPropagation()}
                        onChange={(e) => updateInquiryStatus(item.id, e.target.value)}
                      >
                        <option value="New">New</option>
                        <option value="In progress">In progress</option>
                        <option value="Responded">Responded</option>
                        <option value="Closed">Closed</option>
                      </select>
                    </td>

                    <td style={{ textAlign: "right" }}>
                      <div style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
                        {item.status !== "Closed" ? (
                          <button
                            type="button"
                            className="studio-btn-primary studio-btn-sm"
                            onClick={(event) => { event.stopPropagation(); convertInquiryToProject(item.id); }}
                          >
                            Accept & Create Project
                          </button>
                        ) : (
                          <span className="studio-badge studio-badge-solid" style={{ fontSize: "11px" }}>
                            Archived
                          </span>
                        )}

                        <button
                          type="button"
                          className="studio-btn-secondary studio-btn-sm"
                          style={{ padding: "4px 8px" }}
                          onClick={(event) => { event.stopPropagation(); setDeleteTarget(item); }}
                          title="Delete inquiry"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedInquiry && (() => {
        const inquiry = selectedInquiry;
        const structuredBrief = inquiry.brief && typeof inquiry.brief === "object" ? Object.entries(inquiry.brief).filter(([, value]) => formatBriefValue(value)) : [];
        const briefEntries = structuredBrief.length
          ? structuredBrief.map(([key, value]) => [getQuestionLabel(inquiry.category, key), formatBriefValue(value)])
          : getLegacyBriefEntries(inquiry.message);
        const contact = inquiry.contact || {};
        const references = inquiry.references || {};
        return <div className="studio-modal-overlay inquiry-detail-backdrop" onClick={() => setSelectedInquiry(null)}>
          <section className="studio-modal inquiry-detail-modal" role="dialog" aria-modal="true" aria-labelledby="inquiry-detail-title" onClick={(event) => event.stopPropagation()}>
            <header className="studio-modal-header inquiry-detail-header">
              <div><div className="studio-eyebrow">CLIENT INQUIRY · {inquiry.category || "CREATIVE COMMISSION"}</div><h2 id="inquiry-detail-title" className="studio-serif">{inquiry.clientName || "Client inquiry"}</h2></div>
              <button type="button" className="studio-btn-secondary studio-btn-sm" onClick={() => setSelectedInquiry(null)} aria-label="Close inquiry details"><X size={16} /></button>
            </header>
            <div className="studio-modal-body inquiry-detail-body">
              <section className="inquiry-detail-contact">
                <div><span className="inquiry-detail-label">EMAIL</span>{inquiry.email || contact.email ? <a href={`mailto:${inquiry.email || contact.email}`}>{inquiry.email || contact.email}</a> : <span>Not provided</span>}</div>
                <div><span className="inquiry-detail-label">PHONE</span>{inquiry.phone || contact.phone ? <a href={`tel:${inquiry.phone || contact.phone}`}>{inquiry.phone || contact.phone}</a> : <span>Not provided</span>}</div>
                <div><span className="inquiry-detail-label">PREFERRED CONTACT</span><span>{contact.preferredChannel || "Email"}</span></div>
              </section>

              <section className="inquiry-detail-summary">
                <div><span className="inquiry-detail-label">CATEGORY</span><strong>{inquiry.category || "—"}</strong></div>
                <div><span className="inquiry-detail-label">PROJECT TYPE</span><strong>{inquiry.subCategory || "Bespoke commission"}</strong></div>
                <div><span className="inquiry-detail-label">LOCATION</span><strong>{inquiry.location || inquiry.schedule?.location || "To be discussed"}</strong></div>
                <div><span className="inquiry-detail-label">PREFERRED TIMING</span><strong>{inquiry.timeframe || inquiry.preferredDate || "Flexible"}</strong></div>
                <div><span className="inquiry-detail-label">ESTIMATED BUDGET</span><strong>{formatInquiryBudget(inquiry.budget)}</strong></div>
                <div><span className="inquiry-detail-label">STATUS</span><select className="studio-select" value={inquiry.status} onChange={(event) => { updateInquiryStatus(inquiry.id, event.target.value); setSelectedInquiry({ ...inquiry, status: event.target.value }); }}><option value="New">New</option><option value="In progress">In progress</option><option value="Responded">Responded</option><option value="Closed">Closed</option></select></div>
              </section>

              <section className="inquiry-detail-section"><h3>Creative brief</h3>
                {briefEntries.length ? <dl className="inquiry-detail-answers">{briefEntries.map(([label, value], index) => <div key={`${label}-${index}`}><dt>{label}</dt><dd>{value}</dd></div>)}</dl> : <p className="inquiry-detail-empty">No additional creative brief answers were provided.</p>}
              </section>

              {(references.notes || contact.additionalNotes || inquiry.schedule?.productionNotes) && <section className="inquiry-detail-section"><h3>Additional notes</h3><p className="inquiry-detail-notes">{[references.notes, contact.additionalNotes, inquiry.schedule?.productionNotes].filter(Boolean).join("\n\n")}</p></section>}

              {((references.links || []).length > 0 || (references.files || []).length > 0) && <section className="inquiry-detail-section"><h3>References & attachments</h3><div className="inquiry-detail-references">{(references.links || []).map((href, index) => <a href={href} target="_blank" rel="noreferrer" key={`link-${index}`}><ExternalLink size={13} /> Reference {index + 1}</a>)}{(references.files || []).map((file, index) => <span key={`file-${index}`}>{file.name || `Attachment ${index + 1}`}</span>)}</div></section>}
            </div>
            <footer className="studio-modal-footer inquiry-detail-footer">
              <button type="button" className="studio-btn-secondary" onClick={() => setSelectedInquiry(null)}>Close</button>
              {inquiry.status !== "Closed" && <button type="button" className="studio-btn-primary" onClick={() => { convertInquiryToProject(inquiry.id); setSelectedInquiry(null); }}>Accept & Create Project</button>}
            </footer>
          </section>
        </div>;
      })()}

      {/* Destructive Action Security Re-Authentication Modal */}
      <DestructiveActionModal
        isOpen={Boolean(deleteTarget)}
        title="Purge Client Inquiry"
        itemDescription={
          deleteTarget
            ? `Client inquiry from "${deleteTarget.clientName || deleteTarget.name || "Anonymous"}" (${deleteTarget.category || "General"}) will be permanently purged from the database.`
            : ""
        }
        onConfirm={async () => {
          if (deleteTarget) {
            await deleteInquiry(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
