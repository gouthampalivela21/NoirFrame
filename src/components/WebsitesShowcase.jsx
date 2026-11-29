import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { prefersReducedMotion } from "../utils/helpers.js";
import { useLiveCms } from "../context/LiveCmsContext.jsx";
import { optimizedImageSrc } from "../utils/optimizedImageSrc.js";

const APPLE_EASE = [0.22, 1, 0.36, 1];

export default function WebsitesShowcase() {
  const isReduced = prefersReducedMotion();
  const { home } = useLiveCms();
  const website = home.websiteSection || {};

  const title = website.title || "Website.";
  const subtitle = website.subtitle || "A better way to experience the web.";
  const defaultLaptopAssets = ["/images/websites-showcase-desktop.jpg", "/images/websites-showcase-mobile.jpg"];
  const hasCustomImage = [website.imageDesktop, website.imageMobile].some((image) => image && !defaultLaptopAssets.includes(image));
  const customDesktop = website.imageDesktop && !defaultLaptopAssets.includes(website.imageDesktop) ? website.imageDesktop : "";
  const customMobile = website.imageMobile && !defaultLaptopAssets.includes(website.imageMobile) ? website.imageMobile : "";
  const imageDesktop = optimizedImageSrc(customDesktop || customMobile || "/images/websites-showcase-desktop.jpg");
  const imageMobile = optimizedImageSrc(customMobile || customDesktop || "/images/websites-showcase-mobile.jpg");
  const ctaLink = website.ctaLink || "/experiences/website-design";
  const imageCropStyle = {
    "--website-image-position-desktop": website.imageDesktopObjectPosition || "50% 50%",
    "--website-image-zoom-desktop": Number(website.imageDesktopCropZoom) || 1,
    "--website-image-position-mobile": website.imageMobileObjectPosition || "50% 50%",
    "--website-image-zoom-mobile": Number(website.imageMobileCropZoom) || 1,
  };

  return (
    <section
      className="websites-showcase"
      id="websites"
      aria-label="Phantom Labs — Website Showcase"
      style={imageCropStyle}
    >
      {/* Centered Heading & Tagline in Pure Black Studio Negative Space */}
      <motion.div
        className="websites-showcase__copy"
        initial={isReduced ? false : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.85, ease: APPLE_EASE }}
      >
        <h2 className="websites-showcase__title">{title}</h2>
        <p className="websites-showcase__subtitle">{subtitle}</p>
      </motion.div>

      {/* Clean 2D Laptop Showcase */}
      <motion.div
        className="websites-showcase__visual-wrap"
        initial={isReduced ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.9, delay: 0.06, ease: APPLE_EASE }}
      >
        <Link
          to={ctaLink}
          className="websites-showcase__interactive-link"
          aria-label="Explore Website Design Experience"
        >
          <div className="websites-showcase__stage">
            {hasCustomImage ? (
              <picture className="websites-showcase__picture">
                <source media="(max-width: 768px)" srcSet={imageMobile} />
                <img
                  src={imageDesktop}
                  alt="Laptop displaying the Phantom Labs digital experience"
                  className="websites-showcase__image"
                  width="1056"
                  height="616"
                  loading="lazy"
                  decoding="async"
                />
              </picture>
            ) : (
              <div className="websites-showcase__laptop-art" role="img" aria-label="A laptop displaying a sample architecture studio website">
                <div className="websites-showcase__laptop-screen">
                  <div className="websites-showcase__mock-site">
                    <div className="websites-showcase__mock-nav"><span>ATELIER <small>STUDIO</small></span><div>Projects&nbsp;&nbsp;&nbsp; Studio&nbsp;&nbsp;&nbsp; Journal</div><b>LET’S TALK ↗</b></div>
                    <div className="websites-showcase__mock-hero">
                      <div className="websites-showcase__mock-copy"><span>ARCHITECTURE · INTERIORS</span><strong>A quieter<br />way to live.</strong><small>Spaces shaped by light, landscape, and everyday life.</small><i>DISCOVER THE STUDIO&nbsp; ↗</i></div>
                      <div className="websites-showcase__mock-visual" aria-hidden="true">
                        <span className="websites-showcase__mock-sun" />
                        <span className="websites-showcase__mock-building"><i /><i /><i /><b /></span>
                        <span className="websites-showcase__mock-ground" />
                        <small>HOUSE IN THE GROVE&nbsp; / &nbsp;01</small>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="websites-showcase__laptop-base"><span /></div>
              </div>
            )}
          </div>
        </Link>
      </motion.div>
    </section>
  );
}
