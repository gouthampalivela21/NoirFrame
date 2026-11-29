import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowDownToLine,
  ArrowRight,
  CalendarDays,
  Camera as CameraIcon,
  Check,
  ChevronRight,
  Clock3,
  CreditCard,
  Image as ImageIcon,
  LockKeyhole,
  MapPin,
  MessageCircle,
  Send,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";
import "../styles/clientPortal.css";

const sections = [
  { id: "overview", label: "Overview", path: "/client-portal", icon: ShieldCheck },
  { id: "session", label: "Your session", path: "/client-portal/session", icon: CalendarDays },
  { id: "gallery", label: "Private gallery", path: "/client-portal/gallery", icon: ImageIcon },
  { id: "messages", label: "Messages", path: "/client-portal/messages", icon: MessageCircle },
  { id: "payments", label: "Payments", path: "/client-portal/payments", icon: CreditCard },
];

const steps = ["Reserved", "Preparing", "Photographed", "Gallery delivered"];

function PortalSidebar({ active }) {
  return (
    <aside className="client-portal__sidebar">
      <Link className="client-portal__wordmark" to="/client-portal" aria-label="Phantom Labs client space">
        PHANTOM <span>LABS</span>
      </Link>
      <div className="client-portal__side-rule" />
      <nav className="client-portal__nav" aria-label="Client portal">
        {sections.map(({ id, label, path, icon: Icon }) => (
          <Link key={id} to={path} className={`client-portal__nav-link${active === id ? " is-active" : ""}`} aria-current={active === id ? "page" : undefined}>
            <Icon size={18} strokeWidth={1.5} aria-hidden="true" />
            <span>{label}</span>
            {active === id && <ChevronRight className="client-portal__nav-chevron" size={15} aria-hidden="true" />}
          </Link>
        ))}
      </nav>
      <div className="client-portal__account">
        <div className="client-portal__avatar"><UserRound size={17} strokeWidth={1.4} /></div>
        <div><strong>Ananya Rao</strong><span>Client space</span></div>
      </div>
    </aside>
  );
}

function Eyebrow({ children }) {
  return <p className="client-portal__eyebrow">{children}</p>;
}

function Progress({ current = 1 }) {
  return (
    <div className="client-portal__progress" aria-label={`Session progress: ${steps[current]} of ${steps.length}`}>
      <div className="client-portal__progress-line" />
      {steps.map((step, index) => (
        <div className={`client-portal__progress-step${index < current ? " is-complete" : ""}${index === current ? " is-current" : ""}`} key={step}>
          <span className="client-portal__progress-dot">{index < current && <Check size={12} />}</span>
          <span className="client-portal__progress-label">{step}</span>
        </div>
      ))}
    </div>
  );
}

function BookingLine({ link = "/client-portal/session" }) {
  return (
    <section className="client-portal__booking-line">
      <div className="client-portal__booking-icon"><CalendarDays size={21} strokeWidth={1.4} /></div>
      <div className="client-portal__booking-date"><strong>14 December 2026</strong><span>Portrait session</span></div>
      <div className="client-portal__booking-actions">
        <span className="client-portal__status">Preparing</span>
        <Link to={link} className="client-portal__text-link">View your session <ArrowRight size={15} /></Link>
      </div>
    </section>
  );
}

function GalleryPreview({ compact = false }) {
  return (
    <Link to="/client-portal/gallery" className={`client-portal__gallery-preview${compact ? " is-compact" : ""}`}>
      <div className="client-portal__gallery-frames" aria-hidden="true">
        <div className="client-portal__gallery-frame"><ImageIcon size={21} strokeWidth={1.25} /></div>
        {!compact && <div className="client-portal__gallery-frame"><ImageIcon size={21} strokeWidth={1.25} /></div>}
      </div>
      <span>Your photographs will arrive here.</span>
    </Link>
  );
}

function OverviewScreen({ completed }) {
  const readyCount = completed.filter(Boolean).length;
  return (
    <>
      <header className="client-portal__page-heading">
        <Eyebrow>Private client space <span className="client-portal__sample-mark">Sample</span></Eyebrow>
        <h1>Welcome back, Ananya</h1>
        <p>Everything for your portrait session, in one place.</p>
      </header>
      <BookingLine />
      <div className="client-portal__overview-grid">
        <section className="client-portal__panel client-portal__progress-panel">
          <Eyebrow>Session progress</Eyebrow>
          <h2>2 of 4 steps</h2>
          <Progress current={1} />
          <p className="client-portal__muted">We’re preparing for your session.</p>
        </section>
        <section className="client-portal__panel client-portal__gallery-panel">
          <div className="client-portal__panel-heading"><Eyebrow>Private gallery</Eyebrow><Link to="/client-portal/gallery" aria-label="Open private gallery"><ArrowRight size={17} /></Link></div>
          <GalleryPreview compact />
        </section>
        <section className="client-portal__panel client-portal__note-panel">
          <Eyebrow>Latest note</Eyebrow>
          <div className="client-portal__note-byline"><div className="client-portal__avatar client-portal__avatar--photographer">M</div><div><strong>From Mira</strong><span>Your photographer</span></div></div>
          <blockquote>“I’m looking forward to creating these with you.”</blockquote>
          <Link to="/client-portal/messages" className="client-portal__text-link">Open messages <ArrowRight size={15} /></Link>
        </section>
      </div>
      <div className="client-portal__overview-lower">
        <section className="client-portal__panel client-portal__next-step">
          <div><Eyebrow>Your preparation <span className="client-portal__task-count">{readyCount} of {completed.length} ready</span></Eyebrow><h2>Make the session yours</h2><p>Share a few references or finish your session details before you meet Mira.</p></div>
          <div className="client-portal__prep-progress" aria-label={`${readyCount} of ${completed.length} preparation details complete`}><span style={{ width: `${(readyCount / completed.length) * 100}%` }} /></div>
          <Link to="/client-portal/session" className="client-portal__action-link">Continue preparing <ArrowRight size={15} /></Link>
        </section>
        <section className="client-portal__panel client-portal__at-a-glance">
          <div className="client-portal__panel-heading"><Eyebrow>Session at a glance</Eyebrow><span className="client-portal__mini-status"><span />Confirmed</span></div>
          <div className="client-portal__glance-row"><CalendarDays size={16} /><span>14 December 2026</span><strong>10:00 AM</strong></div>
          <div className="client-portal__glance-row"><MapPin size={16} /><span>Cubbon Park</span><strong>Bengaluru</strong></div>
          <div className="client-portal__glance-row"><Clock3 size={16} /><span>Session length</span><strong>About 90 min</strong></div>
        </section>
      </div>
    </>
  );
}

function SessionScreen({ completed, setCompleted }) {
  const toggle = (index) => setCompleted((items) => items.map((item, itemIndex) => itemIndex === index ? !item : item));
  const tasks = ["Choose your final look", "Share a reference", "Confirm the location"];
  return (
    <>
      <header className="client-portal__page-heading">
        <Eyebrow>Your experience <span className="client-portal__sample-mark">Sample</span></Eyebrow>
        <h1>Your portrait session</h1>
        <p>A considered experience, from first conversation to final frame.</p>
      </header>
      <section className="client-portal__panel client-portal__session-progress"><Progress current={1} /><span className="client-portal__status">Preparing</span></section>
      <section className="client-portal__panel client-portal__session-details">
        <Eyebrow>Your booking</Eyebrow>
        <div className="client-portal__session-detail-row">
          <div><strong>Monday, 14 December 2026</strong><span>10:00 in the morning</span></div>
          <div><MapPin size={17} /><span>Cubbon Park · Bengaluru</span></div>
          <div><UserRound size={17} /><span>Photographer: Mira Shah</span></div>
        </div>
      </section>
      <div className="client-portal__session-lower">
        <section className="client-portal__panel client-portal__tasks">
          <Eyebrow>Before we meet</Eyebrow>
          {tasks.map((task, index) => <button type="button" key={task} className="client-portal__task" onClick={() => toggle(index)}><span className={`client-portal__task-check${completed[index] ? " is-checked" : ""}`}>{completed[index] && <Check size={12} />}</span><span>{task}<small>{completed[index] ? "Complete" : "Whenever you’re ready"}</small></span></button>)}
        </section>
        <section className="client-portal__panel client-portal__session-note"><Eyebrow>A note from Mira</Eyebrow><p>“I’m looking forward to creating these with you. We’ll keep the session relaxed and true to you.”</p><Link to="/client-portal/messages" className="client-portal__text-link">Send Mira a message <ArrowRight size={15} /></Link></section>
      </div>
      <section className="client-portal__session-journey">
        <div className="client-portal__journey-heading"><div><Eyebrow>The experience</Eyebrow><h2>Thoughtfully guided, from start to finish.</h2></div><span>YOUR SESSION JOURNEY</span></div>
        <div className="client-portal__journey-grid">
          <article className="client-portal__journey-item is-active"><span>01</span><Sparkles size={18} /><h3>Plan together</h3><p>Shape the mood, location, and details with Mira.</p></article>
          <article className="client-portal__journey-item"><span>02</span><CameraIcon /><h3>Be present</h3><p>Your session is relaxed, guided, and made around you.</p></article>
          <article className="client-portal__journey-item"><span>03</span><ImageIcon size={18} /><h3>Relive the moments</h3><p>Your finished portraits arrive in your private gallery.</p></article>
        </div>
      </section>
    </>
  );
}

function GalleryScreen() {
  return (
    <>
      <header className="client-portal__page-heading"><Eyebrow>A personal collection <span className="client-portal__sample-mark">Sample</span></Eyebrow><h1>Your private gallery</h1><p>A quiet place for the photographs made just for you.</p></header>
      <section className="client-portal__gallery-title"><div><h2>Portraits in the Park</h2><span>14 December 2026</span></div><span className="client-portal__status">Preparing your gallery</span></section>
      <div className="client-portal__collection-bar"><span><LockKeyhole size={15} /> Private to you</span><span>Portrait session · Bengaluru</span><Link to="/client-portal/session">Session details <ArrowRight size={14} /></Link></div>
      <div className="client-portal__empty-gallery" aria-label="Gallery images will be added after the session">{[0, 1, 2].map((item) => <div className="client-portal__empty-gallery-frame" key={item}><ImageIcon size={24} strokeWidth={1.2} /></div>)}</div>
      <section className="client-portal__gallery-empty-copy"><div className="client-portal__lock-mark"><ShieldCheck size={20} strokeWidth={1.3} /></div><p>Your edited photographs will appear here after your session.</p><span>Only you will be able to view your private collection.</span></section>
      <section className="client-portal__gallery-timeline" aria-label="Gallery delivery steps">
        <div className="client-portal__gallery-timeline-heading"><Eyebrow>From session to keepsake</Eyebrow><span>YOUR GALLERY JOURNEY</span></div>
        <div className="client-portal__gallery-timeline-grid">
          <article className="is-current"><span>01 · NEXT</span><strong>Your session</strong><small>14 December · Cubbon Park</small></article>
          <article><span>02</span><strong>Careful editing</strong><small>Every image refined by Mira</small></article>
          <article><span>03</span><strong>Private delivery</strong><small>Your collection, in this space</small></article>
        </div>
      </section>
    </>
  );
}

function MessagesScreen({ draft, setDraft, messages, setMessages }) {
  const send = (event) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setMessages((items) => [...items, { from: "You", time: "Just now", text }]);
    setDraft("");
  };
  return (
    <>
      <header className="client-portal__page-heading"><Eyebrow>Your photographer <span className="client-portal__sample-mark">Sample conversation</span></Eyebrow><h1>A conversation with Mira</h1><p>Planning your session, together.</p></header>
      <div className="client-portal__messages-layout">
        <section className="client-portal__panel client-portal__thread" aria-label="Sample conversation">
          <div className="client-portal__thread-top"><div className="client-portal__avatar client-portal__avatar--photographer">M</div><div><strong>Mira Shah</strong><span>Photographer · Sample conversation</span></div></div>
          <div className="client-portal__message-list">{messages.map((message, index) => <article className={`client-portal__message${message.from === "You" ? " is-yours" : ""}`} key={`${message.time}-${index}`}><div className="client-portal__message-meta"><strong>{message.from}</strong><time>{message.time}</time></div><p>{message.text}</p></article>)}</div>
          <form className="client-portal__composer" onSubmit={send}><label className="sr-only" htmlFor="client-message">Write a message</label><input id="client-message" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Write a message…" /><button type="submit" aria-label="Send message"><Send size={17} /></button></form>
          <p className="client-portal__demo-note">Messages stay in this sample screen and aren’t sent.</p>
        </section>
        <aside className="client-portal__panel client-portal__conversation-details"><Eyebrow>Session details</Eyebrow><h2>Portrait session</h2><p><CalendarDays size={16} />14 December 2026</p><p><MapPin size={16} />Cubbon Park · Bengaluru</p><Link to="/client-portal/session" className="client-portal__text-link">View session <ArrowRight size={15} /></Link></aside>
      </div>
    </>
  );
}

function PaymentsScreen() {
  return (
    <>
      <header className="client-portal__page-heading"><Eyebrow>Session details <span className="client-portal__sample-mark">Sample</span></Eyebrow><h1>Your payments</h1><p>A clear record of your portrait session.</p></header>
      <section className="client-portal__panel client-portal__invoice">
        <div className="client-portal__invoice-heading"><div><h2>Portrait session</h2><span>14 December 2026</span></div><strong className="client-portal__invoice-amount">₹18,000</strong></div>
        <div className="client-portal__invoice-rule" />
        <div className="client-portal__invoice-details"><div><span>Status</span><strong className="client-portal__paid">Paid in full</strong></div><div><span>Payment date</span><strong>29 November 2026</strong></div><div><span>Payment method</span><strong>Card ending in 2048</strong></div></div>
        <button type="button" className="client-portal__outline-button" disabled><ArrowDownToLine size={16} />Receipt will be available later</button>
        <div className="client-portal__invoice-summary"><div><span>Portrait session</span><strong>₹18,000</strong></div><div><span>Balance due</span><strong>₹0</strong></div></div>
      </section>
      <section className="client-portal__payment-history"><Eyebrow>Payment history</Eyebrow><div className="client-portal__payment-row"><span>29 November 2026</span><span>Portrait session</span><strong>₹18,000</strong><span className="client-portal__completed"><Check size={13} />Completed</span></div></section>
      <p className="client-portal__payment-help">Questions about a payment? <Link to="/client-portal/messages">Contact us</Link></p>
    </>
  );
}

export default function ClientPortal() {
  const { pathname } = useLocation();
  const [completed, setCompleted] = useState([true, false, true]);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState([
    { from: "Mira", time: "10:24 AM", text: "Hello Ananya, I’m looking forward to your portrait session. Do you have a location in mind, or would you like me to suggest a few?" },
    { from: "You", time: "11:07 AM", text: "Cubbon Park sounds lovely. I’m hoping for a relaxed session with soft, natural light." },
    { from: "Mira", time: "11:28 AM", text: "That will be beautiful. When you have a moment, you can share a few references for the mood you have in mind." },
  ]);
  const active = pathname.split("/")[2] || "overview";
  const validActive = sections.some((section) => section.id === active) ? active : "overview";
  const screens = {
    overview: <OverviewScreen completed={completed} />,
    session: <SessionScreen completed={completed} setCompleted={setCompleted} />,
    gallery: <GalleryScreen />,
    messages: <MessagesScreen draft={draft} setDraft={setDraft} messages={messages} setMessages={setMessages} />,
    payments: <PaymentsScreen />,
  };
  return (
    <div className="client-portal">
      <PortalSidebar active={validActive} />
      <main className="client-portal__main">
        <div className="client-portal__mobile-brand"><Link to="/client-portal" className="client-portal__wordmark">PHANTOM <span>LABS</span></Link><span>Client space</span></div>
        <div className="client-portal__content">{screens[validActive]}</div>
        <footer className="client-portal__footer"><span>PHANTOM LABS</span><span>A private client space · Sample screens</span></footer>
      </main>
      <nav className="client-portal__mobile-nav" aria-label="Client portal mobile navigation">
        {sections.map(({ id, label, path, icon: Icon }) => <Link key={id} to={path} className={validActive === id ? "is-active" : ""} aria-current={validActive === id ? "page" : undefined}><Icon size={18} strokeWidth={1.5} /><span>{label === "Your session" ? "Session" : label === "Private gallery" ? "Gallery" : label}</span></Link>)}
      </nav>
    </div>
  );
}
