import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronRight, Eye, EyeOff } from "lucide-react";
import { useStudioAdmin } from "../context/StudioAdminContext.jsx";

import { defaultCollections } from "../../data/collections.js";
import ImageUploadControl from "../components/ImageUploadControl.jsx";

const CANVAS_PAGES = [
  { group: "Main pages", items: [["hero", "Home", "Edit the homepage and every element on it."], ["websiteExperience", "Website Experience", "Edit the showcase, details and calls to action."], ["stories", "Collections", "Edit the collection listing layout."], ["booking", "Booking", "Edit the booking page and its details."]] },
  { group: "Category pages", items: [["categoryPage:portraits", "Portraits", "Edit the complete Portraits page."], ["categoryPage:editorial", "Editorial", "Edit the complete Editorial page."], ["categoryPage:brands", "Brands", "Edit the complete Brands page."], ["categoryPage:commercial", "Commercial", "Edit the complete Commercial page."], ["categoryPage:couples", "Couples", "Edit the complete Couples page."], ["categoryPage:events", "Events", "Edit the complete Events page."]] },
];

export default function WebsiteContentView({ mode = "desktop" }) {
  const navigate = useNavigate();
  const { cmsData, updateCMSPath, saveCMSChanges } = useStudioAdmin();
  const isMobile = mode === "mobile";
  const [publishingOffer, setPublishingOffer] = useState(false);
  const collections = cmsData.collections || defaultCollections;
  const [cardId, setCardId] = useState(defaultCollections[0].id);
  const card = collections.find(item => item.id === cardId) || collections[0];
  const changeCard = patch => updateCMSPath(["collections"], collections.map(item =>
    item.id === card.id ? { ...item, ...patch } : item
  ));
  const offer = cmsData.promotionBar || {};
  const updateOffer = (field, value) => updateCMSPath(["promotionBar", field], value);
  const toggleOfferPublished = async () => {
    if (publishingOffer) return;
    setPublishingOffer(true);
    const nextOffer = { ...offer, published: offer.published !== true };
    updateCMSPath(["promotionBar"], nextOffer);
    await saveCMSChanges({ ...cmsData, promotionBar: nextOffer });
    setPublishingOffer(false);
  };
  const openEditor = (pageId) => navigate("/gouthamspace/cms/" + mode + "/canvas/" + encodeURIComponent(pageId));
  return <div className="canvas-cms-landing">
    <header className="canvas-cms-landing-header">
      <div><div className="studio-eyebrow">{isMobile ? "MOBILE WEBSITE STUDIO" : "DESKTOP WEBSITE STUDIO"}</div><h1 className="studio-serif">Edit your website.</h1><p>Choose a page, then click its text, images or details to edit them directly on the canvas.</p></div>
      <div className="canvas-mode-badge">{isMobile ? "390 px mobile canvas" : "1440 px desktop canvas"}</div>
    </header>
    <section className="canvas-cms-group">
      <div className="canvas-cms-group-heading"><h2>Shared announcement bar</h2><span>One setting for desktop and mobile</span></div>
      <div className="canvas-offer-layout" style={{ display: "grid", gridTemplateColumns: isMobile ? "minmax(0,1fr)" : "minmax(0,1.3fr) minmax(260px,.7fr)", gap: 18, padding: 20, border: "1px solid #e5e0d8", borderRadius: 12, background: "#fff" }}>
        <div style={{ display: "grid", gap: 14 }}>
          <label style={{ display: "grid", gap: 6, color: "#68645d", fontSize: 12 }}>Announcement text
            <input value={offer.message || ""} onChange={(event) => updateOffer("message", event.target.value)} placeholder="A limited-time welcome offer — enjoy 50% off your first session." style={{ width: "100%", minHeight: 40, border: "1px solid #ded9d1", borderRadius: 7, padding: "9px 11px", color: "#25231f", font: "inherit" }} />
          </label>
          <div className="canvas-offer-fields" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <label style={{ display: "grid", gap: 6, color: "#68645d", fontSize: 12 }}>Link label
              <input value={offer.ctaLabel || ""} onChange={(event) => updateOffer("ctaLabel", event.target.value)} placeholder="Enquire now" style={{ minHeight: 40, border: "1px solid #ded9d1", borderRadius: 7, padding: "9px 11px", color: "#25231f", font: "inherit" }} />
            </label>
            <label style={{ display: "grid", gap: 6, color: "#68645d", fontSize: 12 }}>Link destination
              <input value={offer.ctaHref || ""} onChange={(event) => updateOffer("ctaHref", event.target.value)} placeholder="/contact" style={{ minHeight: 40, border: "1px solid #ded9d1", borderRadius: 7, padding: "9px 11px", color: "#25231f", font: "inherit" }} />
            </label>
          </div>
          <p style={{ margin: 0, color: "#858078", fontSize: 11 }}>Edit it from either device view; these fields and its publication state are shared.</p>
        </div>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 14, padding: 15, borderRadius: 9, background: "#f5f3ef" }}>
          <div style={{ color: "#77736d", fontSize: 10, fontWeight: 700, letterSpacing: ".12em" }}>LIVE BAR PREVIEW</div>
          <div style={{ padding: "13px 14px", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 8, background: "#f7f6f2", color: "#25231f", textAlign: "center", fontSize: 13 }}>
            <span>{offer.message || "Your announcement will appear here."}</span>
            {offer.ctaLabel && <span style={{ color: "#0868c9", whiteSpace: "nowrap" }}>{offer.ctaLabel} ›</span>}
          </div>
          <button type="button" className={offer.published ? "studio-btn-secondary" : "studio-btn-primary"} onClick={toggleOfferPublished} disabled={publishingOffer} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, minHeight: 40 }}>
            {publishingOffer ? "Saving…" : offer.published ? <><EyeOff size={15} /> Unpublish offer</> : <><Eye size={15} /> Publish offer</>}
          </button>
        </div>
      </div>
    </section>
    {card && <section className="canvas-cms-group">
      <h2>Collection cards</h2>
      <select className="studio-select" aria-label="Choose collection" value={card.id} onChange={event => setCardId(event.target.value)}>
        {collections.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
      </select>
      <label>Card title<input className="studio-input" value={card.title} onChange={event => changeCard({ title: event.target.value })} /></label>
      <ImageUploadControl key={card.id} label="Card cover" value={card.cover} onChange={cover => changeCard({ cover })} />
      {(card.photos || []).map((photo, index) => <ImageUploadControl key={card.id + index} label={"Gallery photo " + (index + 1)} value={photo}
        onChange={src => changeCard({ photos: card.photos.map((old, i) => i === index ? src : old) })} />)}
      <button className="studio-btn-secondary" onClick={() => changeCard({ photos: [...(card.photos || []), ""] })}>Add gallery photo</button>
      <button className="studio-btn-primary" onClick={() => saveCMSChanges(cmsData)}>Publish CMS changes</button>
    </section>}
    {CANVAS_PAGES.map((group) => <section className="canvas-cms-group" key={group.group}>
      <div className="canvas-cms-group-heading"><h2>{group.group}</h2><span>{group.items.length} pages</span></div>
      <div className="canvas-cms-page-grid">{group.items.map(([id, title, description], index) => <button type="button" className="canvas-cms-page-card" key={id} onClick={() => openEditor(id)}><span className="canvas-cms-page-index">{String(index + 1).padStart(2, "0")}</span><span className="canvas-cms-page-title">{title}</span><span className="canvas-cms-page-description">{description}</span><span className="canvas-cms-open">Open canvas <ChevronRight size={14} /></span></button>)}</div>
    </section>)}
    <section className="canvas-cms-group"><div className="canvas-cms-group-heading"><h2>Homepage category tiles</h2><span>{cmsData.categories?.length || 0} tiles</span></div><div className="canvas-cms-page-grid">{(cmsData.categories || []).map((category, index) => <button type="button" className="canvas-cms-page-card" key={category.id || index} onClick={() => openEditor("category:" + index)}><span className="canvas-cms-page-index">{String(index + 1).padStart(2, "0")}</span><span className="canvas-cms-page-title">{category.title || category.id || "Category"}</span><span className="canvas-cms-page-description">Edit this category tile on the homepage canvas.</span><span className="canvas-cms-open">Open canvas <ChevronRight size={14} /></span></button>)}</div></section>
  </div>;
}
