import React, { useState, useEffect, useMemo, useRef } from "react";
import { Link, useParams, useSearchParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useData } from "../context/DataContext.jsx";
import { useLiveCms } from "../context/LiveCmsContext.jsx";
import { prefersReducedMotion } from "../utils/helpers.js";
import { setPageMetadata } from "../utils/pageMetadata.js";
import {
  CATEGORIES_CONFIG,
  INITIAL_FORM_STATE,
} from "../data/bookingQuestions.js";
import "../styles/bookingBrief.css";

const APPLE_EASE = [0.22, 1, 0.36, 1];

export default function BookingPage() {
  const { category: pathCategory } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addInquiry } = useData();
  const { booking: bookingCms, pages } = useLiveCms();
  const categoryConfigs = useMemo(
    () => ({ ...CATEGORIES_CONFIG, ...(bookingCms?.categories || {}) }),
    [bookingCms?.categories]
  );
  const isReduced = prefersReducedMotion();

  // Detect preselected category from path param or query string (?category=... or ?service=...)
  const detectedCategory = useMemo(() => {
    const raw =
      pathCategory ||
      searchParams.get("category") ||
      searchParams.get("service") ||
      "portraits";
    const normalized = raw.toLowerCase().trim();
    return categoryConfigs[normalized] ? normalized : "portraits";
  }, [pathCategory, searchParams, categoryConfigs]);

  const [currentCategory, setCurrentCategory] = useState(detectedCategory);
  const [currentStep, setCurrentStep] = useState(1); // 1: brief, 2: session details
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  // Sync category if URL param changes
  useEffect(() => {
    if (detectedCategory && categoryConfigs[detectedCategory]) {
      setCurrentCategory(detectedCategory);
    }
  }, [detectedCategory, categoryConfigs]);

  // Session storage key for saving progress
  const storageKey = `phantom_booking_state_${currentCategory}`;

  // Form State
  const [formData, setFormData] = useState(() => {
    try {
      const saved = sessionStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...INITIAL_FORM_STATE,
          ...parsed,
          budget: parsed.budget ?? INITIAL_FORM_STATE.budget,
          category: currentCategory,
        };
      }
    } catch (e) {
      // fallback
    }
    return {
      ...INITIAL_FORM_STATE,
      category: currentCategory,
    };
  });

  // Save to sessionStorage when state changes
  useEffect(() => {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(formData));
    } catch (e) {
      // ignore storage quota issues
    }
  }, [formData, storageKey]);

  // Update document title
  const categoryConfig = categoryConfigs[currentCategory] || categoryConfigs.portraits;
  useEffect(() => {
    setPageMetadata(
      `${pages?.booking?.seoTitle || "Book a Session"}: ${categoryConfig.label} — Phantom Labs`,
      pages?.booking?.seoDescription
    );
    if (window.__lenis) {
      window.__lenis.scrollTo(0, { immediate: true });
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [currentCategory, categoryConfig.label, pages?.booking?.seoTitle]);

  // Field change helpers
  const handleBriefChange = (questionId, value) => {
    setFormData((prev) => ({
      ...prev,
      brief: {
        ...prev.brief,
        [questionId]: value,
      },
    }));
    if (errors[questionId]) {
      setErrors((prev) => ({ ...prev, [questionId]: null }));
    }
  };

  const handleChipToggle = (questionId, chipValue, isMulti = false) => {
    setFormData((prev) => {
      const current = prev.brief[questionId];
      if (isMulti) {
        const arr = Array.isArray(current) ? [...current] : [];
        const index = arr.indexOf(chipValue);
        if (index > -1) {
          arr.splice(index, 1);
        } else {
          arr.push(chipValue);
        }
        return {
          ...prev,
          brief: { ...prev.brief, [questionId]: arr },
        };
      } else {
        return {
          ...prev,
          brief: { ...prev.brief, [questionId]: chipValue },
        };
      }
    });
    if (errors[questionId]) {
      setErrors((prev) => ({ ...prev, [questionId]: null }));
    }
  };

  const handleScheduleChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      schedule: {
        ...prev.schedule,
        [field]: value,
      },
    }));
  };

  const handleContactChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      contact: {
        ...prev.contact,
        [field]: value,
      },
    }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: null }));
    }
  };

  // References Link Management
  const handleLinkChange = (index, value) => {
    setFormData((prev) => {
      const nextLinks = [...(prev.references?.links || [""])];
      nextLinks[index] = value;
      return {
        ...prev,
        references: {
          ...prev.references,
          links: nextLinks,
        },
      };
    });
  };

  const addLinkRow = () => {
    setFormData((prev) => ({
      ...prev,
      references: {
        ...prev.references,
        links: [...(prev.references?.links || [""]), ""],
      },
    }));
  };

  const removeLinkRow = (index) => {
    setFormData((prev) => {
      const nextLinks = (prev.references?.links || [""]).filter((_, i) => i !== index);
      return {
        ...prev,
        references: {
          ...prev.references,
          links: nextLinks.length > 0 ? nextLinks : [""],
        },
      };
    });
  };

  // File Upload Handling
  const handleFileSelect = (e) => {
    const selected = Array.from(e.target?.files || e.dataTransfer?.files || []);
    if (!selected.length) return;

    selected.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64Data = event.target.result;
        const newFile = {
          name: file.name,
          size: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
          type: file.type,
          base64Data,
          previewUrl: file.type.startsWith("image/") ? base64Data : null,
        };

        setFormData((prev) => ({
          ...prev,
          references: {
            ...prev.references,
            files: [...(prev.references?.files || []), newFile],
          },
        }));
      };
      reader.readAsDataURL(file);
    });
  };

  const removeFile = (index) => {
    setFormData((prev) => {
      const nextFiles = (prev.references?.files || []).filter((_, i) => i !== index);
      return {
        ...prev,
        references: {
          ...prev.references,
          files: nextFiles,
        },
      };
    });
  };

  // Step Validation
  const validateStep = (stepNumber) => {
    const errs = {};
    if (stepNumber === 1) {
      if (!formData.brief?.occasionType?.trim()) errs.occasionType = "Please tell us what the session is for.";
      if (!formData.mediaType) errs.mediaType = "Please choose photos, videos, or both.";
      if (!formData.schedule.location.trim()) errs.location = "Please add a location or let us know if you are open to suggestions.";
      if (!formData.schedule.specificDate) errs.specificDate = "Please choose a preferred date.";
      if (!formData.contact.name.trim()) {
        errs.name = "Please enter your name.";
      }
      if (!formData.contact.phone.trim()) errs.phone = "Please enter your mobile number.";
      if (!formData.contact.email.trim()) {
        errs.email = "Please provide a valid email address.";
      } else if (!/\S+@\S+\.\S+/.test(formData.contact.email)) {
        errs.email = "Please provide a valid email address format.";
      }
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (!validateStep(currentStep)) {
      window.scrollTo({ top: 120, behavior: "smooth" });
      return;
    }
    if (currentStep < 2) {
      setCurrentStep((prev) => prev + 1);
      window.scrollTo({ top: 100, behavior: "smooth" });
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
      window.scrollTo({ top: 100, behavior: "smooth" });
    }
  };

  const jumpToStep = (stepNumber) => {
    if (stepNumber < currentStep || validateStep(currentStep)) {
      setCurrentStep(stepNumber);
      window.scrollTo({ top: 100, behavior: "smooth" });
    }
  };

  // Final Brief Submission
  const handleSubmitBrief = async () => {
    if (!validateStep(1)) {
      setCurrentStep(1);
      return;
    }
    setIsSubmitting(true);

    try {
      // Build a comprehensive, formatted creative brief summary
      const mediaLine = `Media requested: ${formData.mediaType || "Photos"}`;
      const briefLines = mediaLine;

      const scheduleLine =
        formData.schedule.specificDate
          ? `Preferred Date: ${formData.schedule.specificDate}`
          : `Target Window: ${formData.schedule.flexibleTimeframe}`;

      const occasionLine = `Occasion / Session: ${formData.brief?.occasionType || categoryConfig.label}`;
      const budgetLine = `Budget Guide: ₹${Number(formData.budget || 5000).toLocaleString("en-IN")} (not a confirmed quote)`;
      const locationLine = `Location: ${formData.schedule.location || "To be discussed"}`;
      const contactChannel = `Preferred Contact: ${formData.contact.preferredChannel}`;
      const linksCount = (formData.references?.links || []).filter(Boolean).length;
      const filesCount = (formData.references?.files || []).length;
      const refSummary = `References: ${linksCount} links, ${filesCount} files attached`;

      const fullMessage = [
        `=== ${categoryConfig.kicker} ===`,
        `Client: ${formData.contact.name} (${formData.contact.email})`,
        contactChannel,
        occasionLine,
        scheduleLine,
        locationLine,
        budgetLine,
        refSummary,
        "\n--- Creative Brief Details ---",
        briefLines,
        formData.references?.notes ? `\nReference Notes:\n${formData.references.notes}` : "",
        formData.contact.additionalNotes ? `\nAdditional Notes:\n${formData.contact.additionalNotes}` : "",
      ]
        .filter(Boolean)
        .join("\n");

      // 1. Upload files to private server storage if any
      let uploadedFilesMeta = [];
      const rawFiles = formData.references?.files || [];
      if (rawFiles.length > 0) {
        try {
          const uploadPromises = rawFiles.map(async (file) => {
            if (file.fileId) return file; // already uploaded
            if (file.base64Data) {
              const res = await fetch("/api/uploads", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  name: file.name,
                  type: file.type,
                  size: file.size,
                  base64Data: file.base64Data,
                }),
              });
              if (res.ok) {
                const json = await res.json();
                return json.file;
              }
            }
            return {
              name: file.name,
              size: file.size,
              type: file.type,
            };
          });
          uploadedFilesMeta = await Promise.all(uploadPromises);
        } catch (uploadErr) {
          console.warn("[Booking] File upload warning:", uploadErr);
          uploadedFilesMeta = rawFiles.map((f) => ({ name: f.name, size: f.size, type: f.type }));
        }
      }

      // 2. Build complete persistent booking brief payload
      const bookingPayload = {
        category: categoryConfig.label,
        kicker: categoryConfig.kicker,
        subCategory:
          formData.brief.occasionType ||
          formData.brief.purpose ||
          formData.brief.occasion ||
          formData.brief.eventType ||
          formData.brief.campaignObjective ||
          formData.brief.projectObjective ||
          formData.brief.publicationStory ||
          "Creative Commission",
        contact: { ...formData.contact },
        clientName: formData.contact.name,
        email: formData.contact.email,
        phone: formData.contact.phone,
        location: formData.schedule.location || "Studio Consultation",
        preferredDate:
          formData.schedule.specificDate || formData.schedule.flexibleTimeframe,
        schedule: { ...formData.schedule },
        brief: {
          occasionType: formData.brief?.occasionType || categoryConfig.label,
          mediaType: formData.mediaType || "Photos",
        },
        references: {
          links: (formData.references?.links || []).filter(Boolean),
          files: uploadedFilesMeta,
          notes: formData.references?.notes || "",
        },
        clientMessage: fullMessage,
        budget: `₹${Number(formData.budget || 5000).toLocaleString("en-IN")}`,
        budgetAmount: Number(formData.budget || 5000),
        status: "New",
        source: `Website Commission — ${categoryConfig.label}`,
      };

      setSubmitError("");
      // 3. Save to backend persistent API (/api/bookings)
      const apiRes = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookingPayload),
      });

      if (!apiRes.ok) {
        const errJson = await apiRes.json().catch(() => ({}));
        throw new Error(errJson.error || "Unable to submit your project brief right now. Please try again.");
      }

      // 4. Save inquiry into studio DataContext
      if (typeof addInquiry === "function") {
        addInquiry({
          ...bookingPayload,
          message: fullMessage,
          notes: [
            contactChannel,
            scheduleLine,
            locationLine,
            refSummary,
            formData.references?.links?.filter(Boolean)?.length
              ? `Inspiration Links: ${formData.references.links.filter(Boolean).join(" | ")}`
              : null,
          ].filter(Boolean),
        });
      }

      // Clear session draft on successful submission
      try {
        sessionStorage.removeItem(storageKey);
      } catch (e) {
        // ignore
      }

      setIsSubmitted(true);
      window.scrollTo({ top: 40, behavior: "smooth" });
    } catch (err) {
      console.error("Error submitting commission brief:", err);
      setSubmitError(err.message || "Unable to submit your project brief. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Category switch handler (if visitor chooses to switch categories)
  const handleCategorySwitch = (newCat) => {
    if (categoryConfigs[newCat]) {
      setCurrentCategory(newCat);
      setShowCategoryPicker(false);
      navigate(`/book?category=${newCat}`, { replace: true });
    }
  };

  return (
    <motion.div
      className="booking-page"
      initial={isReduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={isReduced ? false : { opacity: 0 }}
      transition={{ duration: 0.5, ease: APPLE_EASE }}
    >
      <div className="booking-container">
        
        {/* Inquiry confirmation */}
        {isSubmitted ? (
          <motion.div
            className="booking-form-card booking-confirmation-wrap"
            initial={isReduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: APPLE_EASE }}
          >
            <div className="booking-confirm-icon" aria-hidden="true">
              ✓
            </div>
            <span className="booking-confirm-eyebrow">Inquiry received</span>
            <h1 className="booking-confirm-title">Thank you, <em>{formData.contact.name || "Client"}</em>.</h1>
            <p className="booking-confirm-message">
              Your session brief is with the Phantom Labs team. We’ll be in touch within 24–48 hours.
            </p>

            <div className="booking-confirm-timeline">
              {[
                { step: "01", title: "Studio review", desc: "We review your brief and creative direction." },
                { step: "02", title: "Personal follow-up", desc: `We’ll reach you by ${formData.contact.preferredChannel || "your preferred channel"} to confirm details and explore ideas.` },
                { step: "03", title: "Proposal", desc: "A tailored proposal with recommendations and next steps." },
              ].map((item) => (
                <div className="booking-timeline-card" key={item.step}>
                  <span className="booking-timeline-step-num">{item.step}</span>
                  <h3 className="booking-timeline-title">{item.title}</h3>
                  <p className="booking-timeline-desc">{item.desc}</p>
                </div>
              ))}
            </div>

            <section className="booking-confirm-summary" aria-label="Request summary">
              <h2>Request summary</h2>
              <div className="booking-confirm-summary-grid">
                <div><span>Session / media</span><strong>{formData.mediaType} · {formData.brief?.occasionType || categoryConfig.label}</strong></div>
                <div><span>Preferred date</span><strong>{formData.schedule.specificDate || formData.schedule.flexibleTimeframe || "To be confirmed"}</strong></div>
                <div><span>Budget guide</span><strong>₹{Number(formData.budget || 5000).toLocaleString("en-IN")}</strong></div>
              </div>
            </section>

            <div className="booking-confirm-actions">
              <Link to="/stories" className="booking-btn-next">Return to collections</Link>
              <Link to="/" className="booking-confirm-home-link">Back to home</Link>
            </div>
          </motion.div>
        ) : (
          <>
            {/* ================================================================
                HEADER & CATEGORY PRESELECTION INDICATOR
                ================================================================ */}
            <header className="booking-header">
              <div className="booking-top-meta">
                <span className="booking-kicker">
                  {categoryConfig.kicker}
                </span>

                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span className="booking-category-badge">
                    {categoryConfig.label}
                  </span>
                  <button
                    type="button"
                    className="booking-switch-category-btn"
                    onClick={() => setShowCategoryPicker((prev) => !prev)}
                    aria-label="Switch photography category"
                  >
                    {showCategoryPicker ? "Close Switcher" : "Switch Category"}
                  </button>
                </div>
              </div>

              <h1 className="booking-headline">{categoryConfig.headline}</h1>
              <p className="booking-deck">{categoryConfig.deck}</p>

              {/* Optional Category Switcher Drawer */}
              <AnimatePresence>
                {showCategoryPicker && (
                  <motion.div
                    className="booking-category-selector-card"
                    initial={isReduced ? false : { opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={isReduced ? false : { opacity: 0, height: 0 }}
                    transition={{ duration: 0.35, ease: APPLE_EASE }}
                  >
                    {Object.values(categoryConfigs).map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        className={`booking-cat-choice-btn ${cat.id === currentCategory ? "is-active" : ""}`}
                        onClick={() => handleCategorySwitch(cat.id)}
                      >
                        <span className="booking-cat-choice-title">{cat.label}</span>
                        <span className="booking-cat-choice-desc">{cat.headline}</span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </header>

            {/* ================================================================
                INQUIRY AND CHECKOUT PROGRESS INDICATOR
                ================================================================ */}
            <nav className="booking-progress-wrapper" aria-label="Commission brief progress">
              <div className="booking-progress-bar-track">
                <div
                  className="booking-progress-bar-fill"
                  style={{ width: `${(currentStep - 1) * 100}%` }}
                />
              </div>

              <ol className="booking-steps-list">
                {[
                  { id: 1, label: "Your Brief" },
                  { id: 2, label: "Checkout" },
                ].map((step) => {
                  const isActive = currentStep === step.id;
                  const isCompleted = currentStep > step.id;
                  return (
                    <li key={step.id}>
                      <button
                        type="button"
                        className={`booking-step-item ${isActive ? "is-active" : ""} ${isCompleted ? "is-completed" : ""}`}
                        onClick={() => jumpToStep(step.id)}
                        disabled={step.id > currentStep}
                        aria-current={isActive ? "step" : undefined}
                      >
                        <span className="booking-step-num">
                          {isCompleted ? "✓" : step.id}
                        </span>
                        <span className="booking-step-label">{step.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </nav>

            {/* ================================================================
                MAIN MULTI-STEP FORM CARD
                ================================================================ */}
            <main className="booking-form-card">
              <div>
                {currentStep === 1 ? (
                  <motion.div key="brief-details" initial={isReduced ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: APPLE_EASE }}>
                    <div className="booking-section-title-wrap">
                      <span className="booking-step-eyebrow">YOUR SESSION</span>
                      <h2 className="booking-step-title">Tell us what you have in mind.</h2>
                      <p className="booking-step-sub">A few details help us prepare a thoughtful proposal for your {categoryConfig.label.toLowerCase()} session.</p>
                    </div>
                    <div className="booking-field-group">
                      <label htmlFor="occasionType" className="booking-field-label">Occasion or session type <span style={{ color: "var(--booking-gold)" }}>*</span></label>
                      <input id="occasionType" className="booking-input" type="text" placeholder="Portrait session, engagement, birthday…" value={formData.brief?.occasionType || ""} onChange={(e) => handleBriefChange("occasionType", e.target.value)} />
                      {errors.occasionType && <p className="booking-validation-error">{errors.occasionType}</p>}
                    </div>
                    <div className="booking-field-group">
                      <label className="booking-field-label">What do you need? <span style={{ color: "var(--booking-gold)" }}>*</span></label>
                      <div className="booking-media-options" role="group" aria-label="Choose photos, videos, or both">
                        {["Photos", "Videos", "Photos & Videos"].map((option) => (
                          <button key={option} type="button" className={`booking-chip-btn ${formData.mediaType === option ? "is-selected" : ""}`} aria-pressed={formData.mediaType === option} onClick={() => { setFormData((prev) => ({ ...prev, mediaType: option })); setErrors((prev) => ({ ...prev, mediaType: null })); }}>{option}</button>
                        ))}
                      </div>
                      {errors.mediaType && <p className="booking-validation-error">{errors.mediaType}</p>}
                    </div>
                    <div className="booking-field-group">
                      <label htmlFor="sessionLocation" className="booking-field-label">Location <span style={{ color: "var(--booking-gold)" }}>*</span></label>
                      <input id="sessionLocation" className="booking-input" type="text" placeholder="City, venue, or ‘open to suggestions’" value={formData.schedule.location} onChange={(e) => handleScheduleChange("location", e.target.value)} />
                      {errors.location && <p className="booking-validation-error">{errors.location}</p>}
                    </div>
                    <div className="booking-field-group">
                      <label htmlFor="sessionDate" className="booking-field-label">Preferred date <span style={{ color: "var(--booking-gold)" }}>*</span></label>
                      <input id="sessionDate" className="booking-input" type="date" value={formData.schedule.specificDate || ""} onChange={(e) => { handleScheduleChange("dateType", "specific"); handleScheduleChange("specificDate", e.target.value); }} />
                      {errors.specificDate && <p className="booking-validation-error">{errors.specificDate}</p>}
                    </div>
                    <div className="booking-field-group">
                      <div className="booking-label-row"><label htmlFor="referenceVideo" className="booking-field-label">Reference video link</label><span className="booking-optional-tag">Optional</span></div>
                      <input id="referenceVideo" className="booking-input" type="url" placeholder="Paste a YouTube, Drive, or other reference link" value={formData.references?.links?.[0] || ""} onChange={(e) => handleLinkChange(0, e.target.value)} />
                    </div>
                    <div className="booking-section-title-wrap booking-contact-heading">
                      <span className="booking-step-eyebrow">YOUR CONTACT DETAILS</span>
                      <h2 className="booking-step-title">How can we reach you?</h2>
                    </div>
                    <div className="booking-contact-grid">
                      <div className="booking-field-group"><label htmlFor="contactName" className="booking-field-label">Name <span style={{ color: "var(--booking-gold)" }}>*</span></label><input id="contactName" className="booking-input" type="text" placeholder="Your name" value={formData.contact.name} onChange={(e) => handleContactChange("name", e.target.value)} />{errors.name && <p className="booking-validation-error">{errors.name}</p>}</div>
                      <div className="booking-field-group"><label htmlFor="contactPhone" className="booking-field-label">Mobile number <span style={{ color: "var(--booking-gold)" }}>*</span></label><input id="contactPhone" className="booking-input" type="tel" placeholder="+91 98765 43210" value={formData.contact.phone} onChange={(e) => handleContactChange("phone", e.target.value)} />{errors.phone && <p className="booking-validation-error">{errors.phone}</p>}</div>
                    </div>
                    <div className="booking-contact-grid">
                      <div className="booking-field-group"><label htmlFor="contactEmail" className="booking-field-label">Email <span style={{ color: "var(--booking-gold)" }}>*</span></label><input id="contactEmail" className="booking-input" type="email" placeholder="you@example.com" value={formData.contact.email} onChange={(e) => handleContactChange("email", e.target.value)} />{errors.email && <p className="booking-validation-error">{errors.email}</p>}</div>
                      <div className="booking-field-group"><label className="booking-field-label">How should we reach you?</label><div className="booking-channel-options">{["WhatsApp", "Phone Call", "Email"].map((channel) => <button key={channel} type="button" className={`booking-channel-btn ${formData.contact.preferredChannel === channel ? "is-active" : ""}`} onClick={() => handleContactChange("preferredChannel", channel)}>{channel}</button>)}</div></div>
                    </div>
                    <div className="booking-field-group booking-budget-field">
                      <div className="booking-label-row"><label htmlFor="budgetRange" className="booking-field-label">Your budget</label><output htmlFor="budgetRange" className="booking-budget-value">₹{Number(formData.budget || 5000).toLocaleString("en-IN")}</output></div>
                      <input id="budgetRange" className="booking-budget-range" type="range" min="5000" max="200000" step="5000" value={formData.budget || 5000} onChange={(e) => setFormData((prev) => ({ ...prev, budget: Number(e.target.value) }))} />
                      <div className="booking-budget-limits"><span>₹5,000</span><span>₹2,00,000</span></div>
                      <p className="booking-field-hint">This helps us shape a suitable proposal. It is not a confirmed price or payment.</p>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div key="checkout" initial={isReduced ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: APPLE_EASE }}>
                    <div className="booking-section-title-wrap">
                      <span className="booking-step-eyebrow">STEP 02 / CHECKOUT</span>
                      <h2 className="booking-step-title">Review your session request.</h2>
                      <p className="booking-step-sub">Your selected budget is a planning guide. The studio will confirm the final quote and payment details with you before any payment is due.</p>
                    </div>
                    <div className="booking-checkout-summary">
                      <div className="booking-checkout-row"><span>Session</span><strong>{formData.brief?.occasionType || categoryConfig.label}</strong></div>
                      <div className="booking-checkout-row"><span>Media</span><strong>{formData.mediaType}</strong></div>
                      <div className="booking-checkout-row"><span>Location</span><strong>{formData.schedule.location}</strong></div>
                      <div className="booking-checkout-row"><span>Preferred date</span><strong>{formData.schedule.specificDate}</strong></div>
                      <div className="booking-checkout-row"><span>Contact</span><strong>{formData.contact.name} · {formData.contact.email}</strong></div>
                      <div className="booking-checkout-row"><span>Reach by</span><strong>{formData.contact.preferredChannel}</strong></div>
                      <div className="booking-checkout-total"><span>Budget guide</span><strong>₹{Number(formData.budget || 5000).toLocaleString("en-IN")}</strong></div>
                    </div>
                    <p className="booking-checkout-note">No payment is collected on this page. After reviewing your request, Phantom Labs will send your confirmed proposal and checkout details.</p>
                  </motion.div>
                )}
              </div>

              {submitError && (
                <div
                  role="alert"
                  style={{
                    marginTop: "20px",
                    padding: "12px 16px",
                    borderRadius: "8px",
                    background: "rgba(239, 68, 68, 0.12)",
                    border: "1px solid rgba(239, 68, 68, 0.35)",
                    color: "#FCA5A5",
                    fontSize: "13px",
                    lineHeight: "1.5",
                  }}
                >
                  {submitError}
                </div>
              )}

              {/* ================================================================
                  BOTTOM FORM NAVIGATION BUTTONS
                  ================================================================ */}
              <div className="booking-form-actions">
                {currentStep > 1 ? (
                  <button
                    type="button"
                    className="booking-btn-back"
                    onClick={handleBack}
                  >
                    <span>← Previous Step</span>
                  </button>
                ) : (
                  <Link to="/" className="booking-btn-back">
                    <span>← Return to Home</span>
                  </Link>
                )}

                {currentStep === 1 ? (
                  <button
                    type="button"
                    className="booking-btn-next"
                    onClick={handleNext}
                  >
                    <span>Continue to Checkout →</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    className="booking-btn-next"
                    onClick={handleSubmitBrief}
                    disabled={isSubmitting}
                  >
                    <span>{isSubmitting ? "Sending Request..." : "Send Session Request"}</span>
                  </button>
                )}
              </div>
            </main>
          </>
        )}
      </div>
    </motion.div>
  );
}
