"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { motion } from "motion/react";
import styles from "./CertificateGallery.module.css";

const fullDate = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "long",
  timeZone: "UTC",
});

const monthAndYear = new Intl.DateTimeFormat("en-GB", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
const hoverTransition = { duration: 0.17, ease: [0.22, 1, 0.36, 1] };

function subscribeToMotionPreference(callback) {
  const preference = window.matchMedia(reducedMotionQuery);
  preference.addEventListener("change", callback);
  return () => preference.removeEventListener("change", callback);
}

function prefersReducedMotion() {
  return window.matchMedia(reducedMotionQuery).matches;
}

function getServerMotionPreference() {
  return true;
}

function CertificateDate({ date }) {
  if (!date) return null;

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return null;

  const formatted = /^\d{4}$/.test(date)
    ? date
    : /^\d{4}-\d{2}$/.test(date)
      ? monthAndYear.format(parsed)
      : fullDate.format(parsed);

  return <time dateTime={date}>{formatted}</time>;
}

function hasDocument(certificate) {
  return Boolean(certificate.thumbnail || certificate.documentUrl);
}

function CertificateTitle({ title }) {
  return title.split(/(Hands-On)/).map((part, index) =>
    part === "Hands-On" ? <span key={index} className={styles.unbroken}>{part}</span> : part
  );
}

export default function CertificateGallery({ certificates, children }) {
  const [activeId, setActiveId] = useState(null);
  const [previewState, setPreviewState] = useState("loading");
  const reduceMotion = useSyncExternalStore(subscribeToMotionPreference, prefersReducedMotion, getServerMotionPreference);
  const trackRef = useRef(null);
  const touchStartRef = useRef(null);
  const viewerRef = useRef(null);
  const closeRef = useRef(null);
  const openerRef = useRef(null);
  const titleId = useId();
  const trackId = useId();

  const viewableCertificates = certificates.filter(hasDocument);
  const activeIndex = viewableCertificates.findIndex(({ id }) => id === activeId);
  const activeCertificate = viewableCertificates[activeIndex];
  const press = reduceMotion ? undefined : { scale: 0.98 };

  useEffect(() => {
    const viewer = viewerRef.current;

    if (activeId !== null && viewer && !viewer.open) {
      viewer.showModal();
      closeRef.current?.focus({ preventScroll: true });
    }
  }, [activeId]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    function holdAtEdge(event) {
      const start = touchStartRef.current;
      if (!start || event.touches.length !== 1 || !event.cancelable) return;

      const { clientX, clientY } = event.touches[0];
      const dx = clientX - start.clientX;
      const dy = clientY - start.clientY;
      if (dx * -start.edge > 5 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        // A swipe out of the list wraps on release. Regular swipes stay native.
        event.preventDefault();
      }
    }

    track.addEventListener("touchmove", holdAtEdge, { passive: false });
    return () => track.removeEventListener("touchmove", holdAtEdge);
  }, [certificates.length]);

  function moveGallery(step) {
    const track = trackRef.current;
    const end = track.scrollWidth - track.clientWidth;
    if (end < 2) return;

    const positions = [...new Set([...track.children].map((card) => Math.min(card.offsetLeft, end)))];
    const offset = track.scrollLeft;
    const next = step === 1
      ? positions.find((position) => position > offset + 2)
      : positions.findLast((position) => position < offset - 2);
    const fallback = step === 1 ? 0 : end;
    track.scrollTo({ left: next ?? fallback, behavior: next === undefined || reduceMotion ? "auto" : "smooth" });
  }

  function handleGalleryKeyDown(event) {
    if (event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    moveGallery(event.key === "ArrowLeft" ? -1 : 1);
  }

  function rememberSwipe(event) {
    touchStartRef.current = null;
    if (event.touches.length !== 1) return;

    const track = event.currentTarget;
    const end = track.scrollWidth - track.clientWidth;
    if (end < 2) return;

    const offset = track.scrollLeft;
    const edge = offset <= 16 ? -1 : offset >= end - 16 ? 1 : 0;
    if (edge === 0) return;

    const { clientX, clientY } = event.touches[0];
    touchStartRef.current = { clientX, clientY, edge };
  }

  function finishSwipe(event) {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || event.touches.length !== 0) return;

    const { clientX, clientY } = event.changedTouches[0];
    const dx = clientX - start.clientX;
    const dy = clientY - start.clientY;
    const track = event.currentTarget;
    const end = track.scrollWidth - track.clientWidth;
    if (dx * -start.edge > 48 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      track.scrollTo({ left: start.edge === 1 ? 0 : end, behavior: "auto" });
    }
  }

  function openViewer(event, id) {
    event.currentTarget.dispatchEvent(new CustomEvent("portfolio:dialog-opening", { bubbles: true }));
    openerRef.current = event.currentTarget;
    setPreviewState("loading");
    setActiveId(id);
  }

  function closeViewer() {
    viewerRef.current.close();
    setActiveId(null);
    openerRef.current?.focus({ preventScroll: true });
  }

  function moveViewer(step) {
    const count = viewableCertificates.length;
    const nextIndex = (activeIndex + step + count) % count;
    const next = viewableCertificates[nextIndex];
    const focusedLink = document.activeElement?.dataset?.viewerLink;

    if (focusedLink && !next[focusedLink]) {
      closeRef.current?.focus();
    }

    setPreviewState("loading");
    setActiveId(next.id);
  }

  function handleViewerKeyDown(event) {
    if (event.key === "Tab") {
      const controls = event.currentTarget.querySelectorAll("button:not(:disabled), a[href]");
      const first = controls[0];
      const last = controls[controls.length - 1];
      const boundary = event.shiftKey ? first : last;

      if (document.activeElement === boundary) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }

      return;
    }

    if (viewableCertificates.length < 2 || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }

    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      moveViewer(event.key === "ArrowLeft" ? -1 : 1);
    }
  }

  if (certificates.length === 0) {
    return <>{children}<p className={styles.empty}>No certificates to display.</p></>;
  }

  return (
    <div className={styles.gallery}>
      <div className={styles.galleryHeader}>
        {children}
        {certificates.length > 1 && (
          <div className={styles.galleryControls} role="group" aria-label="Certificate gallery controls">
            <motion.button
              type="button"
              className={styles.arrow}
              data-direction="previous"
              aria-label="Previous certificate"
              aria-controls={trackId}
              whileTap={press}
              transition={hoverTransition}
              onClick={() => moveGallery(-1)}
            />
            <motion.button
              type="button"
              className={styles.arrow}
              aria-label="Next certificate"
              aria-controls={trackId}
              whileTap={press}
              transition={hoverTransition}
              onClick={() => moveGallery(1)}
            />
          </div>
        )}
      </div>
      <ul
        id={trackId}
        className={styles.list}
        aria-label="Certificates"
        role="list"
        ref={trackRef}
        tabIndex={certificates.length > 1 ? 0 : undefined}
        data-lenis-prevent-horizontal
        onKeyDown={handleGalleryKeyDown}
        onTouchStart={rememberSwipe}
        onTouchEnd={finishSwipe}
        onTouchCancel={() => { touchStartRef.current = null; }}
      >
        {certificates.map((certificate, index) => {
          const sourceLabel = certificate.verificationUrl ? "Verify certificate" : "Open original document";

          return (
            <li className={styles.record} key={certificate.id} data-motion-entrance={index}>
              <motion.div
                className={styles.recordInner}
                whileHover={reduceMotion ? undefined : { y: -4 }}
                transition={hoverTransition}
              >
                {certificate.thumbnail && (
                  <motion.button
                    type="button"
                    className={styles.media}
                    aria-haspopup="dialog"
                    aria-label={`View certificate ${certificate.title}`}
                    whileTap={press}
                    transition={hoverTransition}
                    onClick={(event) => openViewer(event, certificate.id)}
                  >
                    <Image
                      src={certificate.thumbnail.src}
                      width={certificate.thumbnail.width}
                      height={certificate.thumbnail.height}
                      sizes="(max-width: 640px) 76vw, (max-width: 950px) 40vw, 374px"
                      alt=""
                    />
                    <span className={styles.previewLabel} aria-hidden="true">
                      View certificate <span className="link-arrow" data-direction="external" />
                    </span>
                  </motion.button>
                )}
                <div className={styles.credential}>
                  <h3 className={styles.credentialTitle}><CertificateTitle title={certificate.title} /></h3>
                  <div className={styles.cardFooter}>
                    <p className={styles.details}>
                      {certificate.issuer && <span>{certificate.issuer}</span>}
                      <CertificateDate date={certificate.date} />
                    </p>
                    <div className={styles.cardActions}>
                      {certificate.documentUrl && !certificate.thumbnail && (
                        <motion.button
                          type="button"
                          className={styles.action}
                          aria-haspopup="dialog"
                          aria-label={`View certificate ${certificate.title}`}
                          whileTap={press}
                          transition={hoverTransition}
                          onClick={(event) => openViewer(event, certificate.id)}
                        >
                          View certificate
                        </motion.button>
                      )}
                      {(certificate.verificationUrl || certificate.documentUrl) && (
                        <a
                          className={styles.action}
                          href={certificate.verificationUrl || certificate.documentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${sourceLabel} ${certificate.title}`}
                        >
                          {sourceLabel}
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            </li>
          );
        })}
      </ul>

      {viewableCertificates.length > 0 && (
        <dialog
          className={styles.viewer}
          ref={viewerRef}
          data-lenis-prevent
          aria-labelledby={titleId}
          onCancel={(event) => {
            event.preventDefault();
            closeViewer();
          }}
          onKeyDown={handleViewerKeyDown}
        >
          {activeCertificate && (
            <>
              <div className={styles.viewerHeader}>
                <div>
                  <h3 id={titleId} className={styles.viewerTitle}>
                    <CertificateTitle title={activeCertificate.title} />
                  </h3>
                  <p className={styles.details}>
                    {activeCertificate.issuer && <span>{activeCertificate.issuer}</span>}
                    <CertificateDate date={activeCertificate.date} />
                  </p>
                </div>
                <button type="button" className={styles.control} ref={closeRef} onClick={closeViewer}>
                  Close
                </button>
              </div>

              {activeCertificate.thumbnail && (
                <div className={styles.preview}>
                  {previewState !== "loaded" && (
                    <p className={styles.previewStatus} role="status">
                      {previewState === "error" ? "The preview could not be loaded." : "Loading preview…"}
                    </p>
                  )}
                  <Image
                    key={activeCertificate.id}
                    src={activeCertificate.thumbnail.src}
                    width={activeCertificate.thumbnail.width}
                    height={activeCertificate.thumbnail.height}
                    sizes="(max-width: 800px) 90vw, 770px"
                    alt={activeCertificate.thumbnail.alt || `Preview of ${activeCertificate.title}`}
                    onLoad={() => setPreviewState("loaded")}
                    onError={() => setPreviewState("error")}
                    data-status={previewState}
                  />
                </div>
              )}

              {(activeCertificate.documentUrl || activeCertificate.verificationUrl) && (
                <div className={styles.viewerLinks}>
                  {activeCertificate.documentUrl && (
                    <a
                      href={activeCertificate.documentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-viewer-link="documentUrl"
                    >
                      Open original document
                    </a>
                  )}
                  {activeCertificate.verificationUrl && (
                    <a
                      href={activeCertificate.verificationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-viewer-link="verificationUrl"
                    >
                      Verify certificate
                    </a>
                  )}
                </div>
              )}

              {viewableCertificates.length > 1 && (
                <nav className={styles.viewerNav} aria-label="Certificate navigation">
                  <button type="button" className={styles.control} onClick={() => moveViewer(-1)}>
                    Previous
                  </button>
                  <p className={styles.viewerPosition} aria-live="polite" aria-atomic="true">
                    <span className={styles.srOnly}>{activeCertificate.title}. </span>
                    {activeIndex + 1} of {viewableCertificates.length}
                  </p>
                  <button type="button" className={styles.control} onClick={() => moveViewer(1)}>
                    Next
                  </button>
                </nav>
              )}
            </>
          )}
        </dialog>
      )}
    </div>
  );
}
