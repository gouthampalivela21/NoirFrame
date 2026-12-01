import React, { useEffect } from "react";
import { Link, useParams } from "react-router-dom";

import { useLiveCms } from "../context/LiveCmsContext.jsx";

import { setPageMetadata } from "../utils/pageMetadata.js";
import { defaultCollections } from "../data/collections.js";
import "../styles/editorialMagazine.css";

export default function StoriesPage() {
  const { collectionId } = useParams();
  const { cms, pages, isLoading } = useLiveCms();
  const storyPage = pages?.stories || {};
  const collections = Array.isArray(cms.collections) ? cms.collections : defaultCollections;
  const title = (storyPage.headline || "Collections").replace(/^Stories Framed in Light\.$/i, "Collections").replace(/\bstories\b/gi, "Collections");

  useEffect(() => {
    setPageMetadata((storyPage.seoTitle || "Collections — Phantom Labs").replace(/Stories(?: & Field Notes)?/gi, "Collections"), storyPage.seoDescription);
    if (window.__lenis) {
      window.__lenis.scrollTo(0, { immediate: true });
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [storyPage.seoTitle, storyPage.seoDescription]);

  const selected = collections.find(item => item.id === collectionId);
  useEffect(() => {
    if (selected && collectionId) {
      setPageMetadata(selected.title + " — Phantom Labs");
      window.scrollTo(0, 0);
    }
  }, [collectionId, selected?.title]);

  if (collectionId) {
    const photos = (selected?.photos || []).filter(Boolean);
    return <main className="stories-magazine-page"><div className="stories-magazine-container">
      <Link to="/stories">← Collections</Link>
      <h1 className="collection-title">{selected?.title || (isLoading ? "Loading…" : "Collection unavailable")}</h1>
      {selected && (photos.length || selected.cover
        ? <div className="independent-gallery">{(photos.length ? photos : [selected.cover]).map((src, index) =>
            <img key={index} src={src} alt={selected.title + ", photograph " + (index + 1)} loading="lazy" />
          )}</div>
        : <p className="stories-magazine-empty">Photographs haven’t been added to this collection yet.</p>)}
    </div></main>;
  }

  return (
    <main className="stories-magazine-page">
      <div className="stories-magazine-container">
        <header className="stories-magazine-header">
          <h1 className="collection-title">{title}</h1>
        </header>

        {isLoading ? (
          <div className="stories-magazine-empty" role="status">Loading collections…</div>
        ) : !collections.length ? (
          <div className="stories-magazine-empty">No collections published yet.</div>
        ) : (
          ["Collections", "More collection cards"].map((row, rowIndex) => (
          <ul key={row} className="collection-hand" aria-label={row}>
            {collections.slice(rowIndex ? Math.ceil(collections.length / 2) : 0, rowIndex ? collections.length : Math.ceil(collections.length / 2)).map((story, index) => (
              <li key={story.id}>
                <Link className="collection-card" to={"/stories/" + encodeURIComponent(story.id)}>
                  {story.cover ? <img src={story.cover} alt="" loading={!rowIndex && index < 3 ? "eager" : "lazy"} /> : <span className="collection-empty-cover" aria-hidden="true" />}
                  <span className="collection-caption">
                    {story.title}
                    <span aria-hidden="true">↗</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          ))
        )}
      </div>
    </main>
  );
}
