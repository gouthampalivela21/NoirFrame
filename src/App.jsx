import React, { useEffect, Suspense, lazy } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";

import Navbar from "./components/Navbar.jsx";
import PromotionBar from "./components/PromotionBar.jsx";
import Footer from "./components/Footer.jsx";
import CmsCanvasBridge from "./components/CmsCanvasBridge.jsx";
import { LiveCmsProvider, useLiveCms } from "./context/LiveCmsContext.jsx";


// Public Pages
const Home = lazy(() => import("./pages/Home.jsx"));
const WebsiteExperiencePage = lazy(() => import("./pages/WebsiteExperiencePage.jsx"));
const EditorialFeaturePage = lazy(() => import("./pages/EditorialFeaturePage.jsx"));
const BookingPage = lazy(() => import("./pages/BookingPage.jsx"));
const StoriesPage = lazy(() => import("./pages/StoriesPage.jsx"));
const JourneysPage = lazy(() => import("./pages/JourneysPage.jsx"));
const StudioPage = lazy(() => import("./pages/StudioPage.jsx"));
const ClientPortal = lazy(() => import("./pages/ClientPortal.jsx"));

// Admin Dashboard & Live CMS
const AdminDashboard = lazy(() => import("./admin/AdminDashboard.jsx"));

function AppShell() {
  const location = useLocation();
  const { cms } = useLiveCms();
  const isAdmin =
    location.pathname === "/gouthamspace" ||
    location.pathname.startsWith("/gouthamspace/");
  const isClientPortal = location.pathname.startsWith("/client-portal");
  const isBooking = location.pathname.startsWith("/book") || location.pathname.startsWith("/contact");
  const isExperience = location.pathname.startsWith("/experiences") || isBooking;
  const isEditorial =
    location.pathname.startsWith("/explore") ||
    location.pathname.startsWith("/stories/portraits") ||
    location.pathname.startsWith("/stories") ||
    location.pathname.startsWith("/journeys") ||
    location.pathname.startsWith("/studio");
  const cmsPageId = location.pathname === "/"
    ? "hero"
    : location.pathname.startsWith("/experiences")
      ? "websiteExperience"
      : location.pathname.startsWith("/journeys")
        ? "journeys"
        : location.pathname.startsWith("/stories")
          ? "stories"
          : location.pathname.startsWith("/studio")
            ? "studio"
            : location.pathname.startsWith("/book") || location.pathname.startsWith("/contact")
              ? "booking"
              : null;
  const isCmsPreview = new URLSearchParams(location.search).get("cmsPreview") === "1";
  const isCmsCanvas = isCmsPreview && new URLSearchParams(location.search).get("cmsCanvas") === "1";
  const isUnpublishedPage = !isAdmin && !isCmsPreview && cmsPageId && cms.pagePublication?.[cmsPageId] === false;

  // Discourage casual copying of public-site photos. The CMS canvas is exempt
  // so its image selection and crop/reposition interactions continue to work.
  useEffect(() => {
    if (isAdmin || isCmsCanvas) return undefined;
    const findMedia = (target) => {
      const element = target?.nodeType === Node.ELEMENT_NODE ? target : target?.parentElement;
      return element?.closest?.("img, picture, video, canvas, [data-protected-image]") || null;
    };
    const blockMediaAction = (event) => {
      if (!findMedia(event.target)) return;
      event.preventDefault();
    };
    const blockMediaCopy = (event) => {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed) return;
      const anchor = selection.anchorNode?.nodeType === Node.ELEMENT_NODE
        ? selection.anchorNode
        : selection.anchorNode?.parentElement;
      const selectionHasMedia = findMedia(event.target) || findMedia(anchor) ||
        Array.from({ length: selection.rangeCount }, (_, index) => {
          const fragment = selection.getRangeAt(index).cloneContents();
          return fragment.querySelector?.("img, picture, video, canvas, [data-protected-image]");
        }).some(Boolean);
      if (selectionHasMedia) event.preventDefault();
    };
    document.body.classList.add("site-image-protection");
    document.addEventListener("contextmenu", blockMediaAction, true);
    document.addEventListener("dragstart", blockMediaAction, true);
    document.addEventListener("copy", blockMediaCopy, true);
    return () => {
      document.body.classList.remove("site-image-protection");
      document.removeEventListener("contextmenu", blockMediaAction, true);
      document.removeEventListener("dragstart", blockMediaAction, true);
      document.removeEventListener("copy", blockMediaCopy, true);
    };
  }, [isAdmin, isCmsCanvas]);

  const scrollToHashTarget = React.useCallback((targetId) => {
    if (!targetId) return;
    let attempts = 0;
    const tryScroll = () => {
      const el = document.getElementById(targetId);
      if (el) {
        const offset = targetId === "websites" ? 0 : -56;
        const top = el.getBoundingClientRect().top + window.scrollY + offset;
        window.scrollTo({ top, behavior: "smooth" });
        return;
      }
      if (attempts < 15) {
        attempts += 1;
        requestAnimationFrame(tryScroll);
      }
    };
    requestAnimationFrame(tryScroll);
  }, []);

  // Coordinated scroll position restoration across route transitions
  useEffect(() => {
    if (typeof window !== "undefined" && "scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    if (isAdmin) {
      window.scrollTo(0, 0);
      return;
    }

    const targetId = location.hash ? location.hash.replace("#", "") : null;

    if (!targetId) {
      window.scrollTo(0, 0);
    } else {
      scrollToHashTarget(targetId);
    }
  }, [location.pathname, location.hash, isAdmin, scrollToHashTarget]);

  return (
    <>
      <CmsCanvasBridge />
      {!isAdmin && !isClientPortal && <Navbar />}
      {!isAdmin && !isClientPortal && <PromotionBar />}

      <main
        className={cms.promotionBar?.published === true ? "site-main--with-promotion" : ""}
        style={{
          minHeight: isAdmin ? "100vh" : isExperience || isEditorial ? "100vh" : undefined,
          backgroundColor: isAdmin || isClientPortal ? "#f7f3ed" : isExperience ? "#050505" : isEditorial ? "#f7ede0" : undefined,
        }}
      >
        {isUnpublishedPage ? (
          <section className="cms-page-unpublished" aria-live="polite">
            <p>PAGE UNAVAILABLE</p>
            <h1>This page is currently unpublished.</h1>
            <a href="/">Return to the homepage</a>
          </section>
        ) : <Routes location={location} key={isAdmin ? "admin-shell" : location.pathname}>
            {/* Admin Dashboard & Live CMS */}
            <Route
              path="/gouthamspace/*"
              element={
                <Suspense
                  fallback={
                    <div style={{ minHeight: "100vh", background: "#FAF8F5" }} />
                  }
                >
                  <AdminDashboard />
                </Suspense>
              }
            />
            {/* Public Website Routes */}
            <Route
              path="/client-portal/*"
              element={
                <Suspense fallback={<div className="page-loader-placeholder" style={{ minHeight: "100vh", background: "#f7f3ed" }} />}>
                  <ClientPortal />
                </Suspense>
              }
            />
            <Route
              path="/"
              element={
                <Suspense fallback={<div className="page-loader-placeholder" />}>
                  <Home />
                </Suspense>
              }
            />
            <Route
              path="/experiences/website-design"
              element={
                <Suspense
                  fallback={
                    <div
                      className="page-loader-placeholder"
                      style={{ minHeight: "100vh", background: "#050505" }}
                    />
                  }
                >
                  <WebsiteExperiencePage />
                </Suspense>
              }
            />
            <Route
              path="/explore/portraits"
              element={
                <Suspense
                  fallback={
                    <div
                      className="page-loader-placeholder"
                      style={{ minHeight: "100vh", background: "#f7ede0" }}
                    />
                  }
                >
                  <EditorialFeaturePage categoryOverride="portraits" />
                </Suspense>
              }
            />
            <Route
              path="/explore/:category"
              element={
                <Suspense
                  fallback={
                    <div
                      className="page-loader-placeholder"
                      style={{ minHeight: "100vh", background: "#f7ede0" }}
                    />
                  }
                >
                  <EditorialFeaturePage />
                </Suspense>
              }
            />
            <Route path="/stories/portraits" element={<Navigate to="/explore/portraits" replace />} />
            
            <Route
              path="/stories"
              element={
                <Suspense fallback={<div className="page-loader-placeholder" />}>
                  <StoriesPage />
                </Suspense>
              }
            />
            <Route
              path="/journeys"
              element={
                <Suspense fallback={<div className="page-loader-placeholder" />}>
                  <JourneysPage />
                </Suspense>
              }
            />
            <Route
              path="/studio"
              element={
                <Suspense fallback={<div className="page-loader-placeholder" />}>
                  <StudioPage />
                </Suspense>
              }
            />

            {/* Booking & Creative Brief Routes */}
            <Route
              path="/book/:category?"
              element={
                <Suspense
                  fallback={
                    <div
                      className="page-loader-placeholder"
                      style={{ minHeight: "100vh", background: "#050505" }}
                    />
                  }
                >
                  <BookingPage />
                </Suspense>
              }
            />
            <Route
              path="/book"
              element={
                <Suspense
                  fallback={
                    <div
                      className="page-loader-placeholder"
                      style={{ minHeight: "100vh", background: "#050505" }}
                    />
                  }
                >
                  <BookingPage />
                </Suspense>
              }
            />
            <Route
              path="/contact"
              element={
                <Suspense
                  fallback={
                    <div
                      className="page-loader-placeholder"
                      style={{ minHeight: "100vh", background: "#050505" }}
                    />
                  }
                >
                  <BookingPage />
                </Suspense>
              }
            />

            {/* Preserve Homepage CTA Destinations Cleanly */}
            <Route path="/work" element={<Navigate to="/stories" replace />} />
            <Route path="/services" element={<Navigate to="/journeys" replace />} />

            {/* Fallback for all other routes redirects to home */}
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>}
      </main>

      {!isAdmin && !isClientPortal && <Footer />}
    </>
  );
}

export default function App() {
  return (
    <LiveCmsProvider>
      <AppShell />
    </LiveCmsProvider>
  );
}
