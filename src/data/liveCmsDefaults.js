// Public homepage content used when the live CMS is unavailable or has not yet
// been configured in a production environment.
import { EDITORIAL_STORIES } from "./editorialStories.js";
import { CATEGORIES_CONFIG } from "./bookingQuestions.js";
import { withoutDemoPhotoReferences } from "../utils/demoPhotoPlaceholders.js";

export const defaultLiveCmsCategories = [
  {
    id: "portraits",
    title: "Portraits.",
    tagline: "Timeless, Personal, You.",
    primaryLabel: "Explore",
    primaryTo: "/explore/portraits",
    secondaryLabel: "Book Now",
    secondaryTo: "/book?category=portraits",
    theme: "light",
    layout: "stacked",
    image: "/images/tiles/tile-portraits.jpg",
    alt: "Fine-art editorial studio portrait",
  },
  {
    id: "couples",
    title: "Couples.",
    tagline: "Stories of Two.",
    primaryLabel: "Explore",
    primaryTo: "/explore/couples",
    secondaryLabel: "Book Now",
    secondaryTo: "/book?category=couples",
    theme: "light",
    layout: "stacked",
    image: "/images/tiles/tile-couples.jpg",
    alt: "Intimate golden-hour couple portrait",
  },
  {
    id: "events",
    title: "Events.",
    tagline: "Moments. People. Celebrations.",
    primaryLabel: "Explore",
    primaryTo: "/explore/events",
    secondaryLabel: "Book Now",
    secondaryTo: "/book?category=events",
    theme: "dark",
    layout: "stacked",
    image: "/images/tiles/tile-events.jpg",
    alt: "Warmly lit celebration pavilion",
  },
  {
    id: "brands",
    title: "Brands.",
    tagline: "Visuals for Modern Brands.",
    primaryLabel: "Explore",
    primaryTo: "/explore/brands",
    secondaryLabel: "Book Now",
    secondaryTo: "/book?category=brands",
    theme: "dark",
    layout: "stacked",
    image: "/images/tiles/tile-brands.jpg",
    alt: "Luxury fragrance product photographed in studio light",
  },
  {
    id: "commercial",
    title: "Commercial.",
    tagline: "Spaces, Form & Architecture.",
    primaryLabel: "Explore",
    primaryTo: "/explore/commercial",
    secondaryLabel: "Book Now",
    secondaryTo: "/book?category=commercial",
    theme: "light",
    layout: "split",
    image: "/images/tiles/tile-commercial.jpg",
    alt: "Modern glass-and-concrete architecture",
  },
  {
    id: "editorial",
    title: "Editorial.",
    tagline: "Fashion, Monographs & Narrative.",
    primaryLabel: "Explore",
    primaryTo: "/explore/editorial",
    secondaryLabel: "Book Now",
    secondaryTo: "/book?category=editorial",
    theme: "light",
    layout: "split",
    image: "/images/tiles/tile-editorial.jpg",
    alt: "High-fashion editorial portrait",
  },
];

export const defaultLiveCmsStories = Object.values(EDITORIAL_STORIES);

export const defaultLiveCmsPages = {
  stories: {
    eyebrow: "Visual Monographs & Field Notes",
    headline: "Stories Framed in Light.",
    intro: "A continuous journal of editorial portraiture, natural light observations, and unhurried human encounters.",
    seoTitle: "Stories & Field Notes — Phantom Labs",
    seoDescription: "Visual monographs, field notes and photographic stories from Phantom Labs.",
  },
  booking: {
    confirmationTitle: "Project Brief Received.",
    confirmationIntro: "Thank you for sharing your idea. We’ll review your brief and be in touch soon.",
    seoTitle: "Book a Session",
    seoDescription: "Share your project brief with Phantom Labs and start planning a photography commission.",
    steps: [
      { id: 1, label: "Project Brief", eyebrow: "Step 01 / Creative Vision", title: "The Project Brief", description: "Tell us what matters most to your" },
      { id: 2, label: "Schedule", eyebrow: "Step 02 / Schedule & Logistics", title: "Timeline, Setting & Production", description: "Let us know when and where you would like this production to take place." },
      { id: 3, label: "References", eyebrow: "Step 03 / Visual Direction", title: "Inspiration & References", description: "Share any moodboards or files that capture the atmosphere you envision." },
      { id: 4, label: "Contact", eyebrow: "Step 04 / Communication", title: "How Should We Reach You?", description: "Share your preferred contact method and consultation availability." },
      { id: 5, label: "Review", eyebrow: "Step 05 / Final Review", title: "Review Project Brief", description: "Confirm your creative brief before sending. You can edit any section by clicking the Edit link." },
    ],
    confirmationTimeline: [
      { step: "Step 01 / Studio Review", title: "Artistic Evaluation", desc: "We review your brief, aesthetic direction, and scheduling within 24–48 hours." },
      { step: "Step 02 / Consultation", title: "Tailored Proposal", desc: "We connect via {channel} with creative notes, date windows, and pricing scope." },
      { step: "Step 03 / Alignment", title: "No Upfront Commitment", desc: "Final shot lists, locations, and fees are agreed upon together before any deposit is made." },
    ],
  },
  seo: {
    title: "Phantom Labs — Creative Production Studio",
    description: "Fine art portraits, editorial campaigns, and bespoke creative production.",
  },
};

export const defaultLiveCmsNavigation = [
  { label: "Home", to: "/" },
  { label: "Collections", to: "/stories" },
  { label: "Contact", to: "/contact" },
];

export const defaultLiveCmsWebsiteExperience = {
  seoTitle: "Website Experience — PHANTOM LABS",
  seoDescription: "An interactive look inside a bespoke digital experience by Phantom Labs.",
  heroLabel: "WEBSITE EXPERIENCE",
  heroHeadlineFirst: "Websites that",
  heroHeadlineSecond: "feel different.",
  heroSubtitle: "We design and develop digital experiences that turn ideas into something extraordinary.",
  storyKicker: "03 / DESIGN STORY",
  storyTitle: "Designed with restraint. Built to hold attention.",
  storyBody: "Every proportion, margin, and light cue is calibrated so the product commands the room — never visual noise.",
  filmKicker: "04 / THE PROCESS",
  filmStages: [
    { num: "1.", title: "Discovery", caption: "Brand research & visual goals" },
    { num: "2.", title: "Strategy", caption: "Narrative structure & conversion path" },
    { num: "3.", title: "UI/UX Architecture", caption: "Grid systems & user flow clarity" },
    { num: "4.", title: "Visual Design", caption: "Typography, lighting & restraint" },
    { num: "5.", title: "Development", caption: "Motion, performance & clean code" },
    { num: "6.", title: "Testing & Launch", caption: "Cross-browser QA & live release" },
  ],
  mobileStoryTitle: "Designed with restraint. Built to hold attention.",
  mobileStoryBody: "Tap any stage below to inspect how the architecture inside the MacBook screen evolves from discovery to production release.",
  finalKicker: "05 / FINAL REVEAL",
  finalCaption: "Precision crafted from concept to live viewport.",
  scrollLabel: "SCROLL TO EXPLORE",
  visionKicker: "THE VISION",
  visionTitle: "More than a website.",
  visionBody: "We don’t just build websites. We create digital experiences that communicate identity, evoke emotion, and make brands unforgettable.",
  visionImage: "/images/hero-villa-wide.jpg",
  visionImageWebp: "/images/hero-villa-wide.webp",
  visionImageAlt: "Architectural glass villa glowing at twilight overlooking misty mountains",
  processKicker: "METHODOLOGY",
  processTitle: "Our Creative Process",
  processTimeline: [
    { step: "01", name: "DISCOVER", desc: "Understanding the brand, audience, goals and vision." },
    { step: "02", name: "DEFINE", desc: "Creating the creative direction and digital strategy." },
    { step: "03", name: "DESIGN", desc: "Crafting intuitive interfaces and distinctive visual identities." },
    { step: "04", name: "DEVELOP", desc: "Transforming designs into responsive, high-performance experiences." },
    { step: "05", name: "DELIVER", desc: "Testing, refining and launching the final experience." },
  ],
  insideKicker: "ANATOMY OF THE EXPERIENCE",
  insideTitle: "Inside the Website",
  insideIntro: "Select any layer below to open its enlarged interactive inspection view.",
  modules: [
    { id: "homepage", index: "01", title: "Homepage", tag: "FULL-BLEED ENTRY", summary: "A full-viewport architectural composition with typography placed in natural negative space.", specs: ["100dvh Stage", "Cover Focal Positioning", "Subtle Gradient Scrim"], image: "/images/hero-villa-wide.webp" },
    { id: "navigation", index: "02", title: "Navigation", tag: "RESTRAINED CHROME", summary: "A calm navigation bar with clear destinations and adaptive contrast.", specs: ["Single-row Navigation", "Adaptive Contrast", "Keyboard Accessible"] },
    { id: "typography", index: "03", title: "Typography", tag: "EDITORIAL HIERARCHY", summary: "A clear type system with fluid sizing across desktop and mobile.", specs: ["Fluid Type Scale", "Editorial Hierarchy", "Accessible Contrast"] },
    { id: "ui-components", index: "04", title: "UI Components", tag: "MODULAR SYSTEM", summary: "Simple controls and native dialogs designed for pointer and touch.", specs: ["Native Dialogs", "Quiet Borders", "Touch-safe Targets"] },
    { id: "mobile-experience", index: "05", title: "Mobile Experience", tag: "ADAPTIVE VIEWPORT", summary: "Purpose-cropped imagery and responsive layouts for smaller screens.", specs: ["Portrait Art Direction", "No Horizontal Overflow", "Native Scrolling"], image: "/images/hero-villa-mobile.webp" },
    { id: "animations", index: "06", title: "Animations & Interactions", tag: "COMPOSITOR PHYSICS", summary: "Subtle transitions that respect reduced-motion preferences.", specs: ["Opacity and Transform", "Smooth Transitions", "Reduced Motion Support"] },
  ],
  technologyKicker: "TECHNOLOGY",
  technologyTitle: "Engineered for quiet speed.",
  technology: [
    { name: "React", role: "Component Architecture", detail: "A modular interface built for clarity and future growth." },
    { name: "Vite", role: "Build Engine", detail: "A fast development and production build workflow." },
    { name: "GSAP & ScrollTrigger", role: "Scroll Choreography", detail: "Carefully paced scroll interactions." },
    { name: "Lenis", role: "Smooth Inertia", detail: "Consistent, natural-feeling page movement." },
    { name: "Framer Motion", role: "Surface Transitions", detail: "Coordinated page and interface transitions." },
    { name: "Modern CSS", role: "Optical Rendering", detail: "Responsive layouts and fluid type." },
    { name: "Supabase", role: "Studio Backend", detail: "A managed data layer for studio operations." },
  ],
  ctaTitle: "Let’s create something unforgettable.",
  ctaSubtitle: "Your next digital experience starts with an idea.",
  ctaLabel: "Start a Conversation",
  ctaLink: "/contact",
  backLabel: "Return to PHANTOM LABS",
};

export const defaultLiveCmsFooter = {
  tagline: "Visual stories, framed differently.",
  address: "Bangalore, India · Worldwide Inquiries",
  email: "studio@phantomlabs.in",
  phone: "+91 (0) 80 4920 1800",
  instagram: "https://instagram.com/phantomlabs.in",
  linkedin: "https://linkedin.com",
  copyright: "© 2026 Phantom Labs Studio. All rights reserved.",
  links: defaultLiveCmsNavigation,
};

export const defaultLiveCmsPromotionBar = {
  message: "A little something for the stories ahead — enjoy 50% off your first portrait session for a limited time.",
  ctaLabel: "Enquire now",
  ctaHref: "/contact",
  published: true,
};

export const defaultLiveCmsBranding = {
  logoLight: "/images/phantom-labs-logo.png",
  logoDark: "/images/phantom-labs-logo-white.png",
  logoAlt: "PHANTOM LABS",
  headerCtaLabel: "Start a Conversation",
  headerCtaLink: "/contact",
};

export function withLiveCmsDefaults(cms = {}) {

  return withoutDemoPhotoReferences({
    ...cms,
    promotionBar: { ...defaultLiveCmsPromotionBar, ...(cms.promotionBar || {}) },
    categories:
      Array.isArray(cms.categories) && cms.categories.length
        ? cms.categories
        : defaultLiveCmsCategories,
    stories:
      Array.isArray(cms.stories) && cms.stories.length
        ? cms.stories
        : defaultLiveCmsStories,
    booking: {
      categories: { ...CATEGORIES_CONFIG, ...(cms.booking?.categories || {}) },
    },
    pages: {
      ...defaultLiveCmsPages,
      ...(cms.pages || {}),
      stories: { ...defaultLiveCmsPages.stories, ...(cms.pages?.stories || {}) },
      booking: { ...defaultLiveCmsPages.booking, ...(cms.pages?.booking || {}) },
      seo: { ...defaultLiveCmsPages.seo, ...(cms.pages?.seo || {}) },
    },
    websiteExperience: { ...defaultLiveCmsWebsiteExperience, ...(cms.websiteExperience || {}) },
    navigation: Array.isArray(cms.navigation) && cms.navigation.length ? cms.navigation : defaultLiveCmsNavigation,
    branding: { ...defaultLiveCmsBranding, ...(cms.branding || {}) },
    footer: { ...defaultLiveCmsFooter, ...(cms.footer || {}), links: cms.footer?.links || defaultLiveCmsFooter.links },
  });
}
