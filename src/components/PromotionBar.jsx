import React from "react";
import { Link } from "react-router-dom";
import { useLiveCms } from "../context/LiveCmsContext.jsx";

export default function PromotionBar() {
  const { cms } = useLiveCms();
  const promotion = cms?.promotionBar;
  if (promotion?.published !== true || !String(promotion.message || "").trim()) return null;

  const label = String(promotion.ctaLabel || "").trim();
  const href = String(promotion.ctaHref || "").trim();
  const isExternal = /^https?:\/\//i.test(href);
  return (
    <aside className="promotion-bar" aria-label="Studio offer">
      <span>{promotion.message}</span>
      {label && href && (isExternal ? (
        <a className="promotion-bar__link" href={href} target="_blank" rel="noreferrer">{label}<span aria-hidden="true"> ›</span></a>
      ) : (
        <Link className="promotion-bar__link" to={href}>{label}<span aria-hidden="true"> ›</span></Link>
      ))}
    </aside>
  );
}
