"use client";

import Image from "next/image";
import EmblaCarousel from "embla-carousel";
import { useEffect, useId, useRef, useState } from "react";
import { motion } from "motion/react";
import styles from "./CertificateGallery.module.css";
import useReducedMotionPreference from "./useReducedMotionPreference";

const fullDate = new Intl.DateTimeFormat("en-US", {
  dateStyle: "long",
  timeZone: "UTC",
});

const monthAndYear = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const hoverTransition = { duration: 0.17, ease: [0.22, 1, 0.36, 1] };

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
  const reduceMotion = useReducedMotionPreference();
  const viewerRef = useRef(null);
  const closeRef = useRef(null);
  const openerRef = useRef(null);
  const titleId = useId();
  const trackId = useId();
  const viewportRef = useRef(null);
  const carouselRef = useRef(null);
  const [position, setPosition] = useState(0);
  const [canScroll, setCanScroll] = useState(false);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport || certificates.length < 2) return;
    const carousel = EmblaCarousel(viewport, { align: "start", loop: true, duration: reduceMotion ? 0 : 24 });
    carouselRef.current = carousel;
    viewport.dataset.ready = "true";
    function sync() {
      setPosition(carousel.selectedScrollSnap());
      setCanScroll(carousel.canScrollNext() || carousel.canScrollPrev());
    }
    sync();
    carousel.on("select", sync).on("reInit", sync);

    // Touch dragging is handled by the carousel. Translate horizontal wheel
    // gestures once per swipe and leave vertical scrolling to the document.
    let distance = 0;
    let moved = false;
    let wheelTimer;
    function onWheel(event) {
      if (event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      if (!carousel.canScrollNext() && !carousel.canScrollPrev()) return;
      event.preventDefault();
      clearTimeout(wheelTimer);
      wheelTimer = setTimeout(() => { distance = 0; moved = false; }, 150);
      if (distance * event.deltaX < 0) {
        distance = 0;
        moved = false;
      }
      const unit = event.deltaMode === 2 ? viewport.clientWidth : event.deltaMode === 1 ? 16 : 1;
      distance += event.deltaX * unit;
      if (!moved && Math.abs(distance) >= 28) {
        moved = true;
        if (distance > 0) carousel.scrollNext(reduceMotion);
        else carousel.scrollPrev(reduceMotion);
      }
    }
    viewport.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      clearTimeout(wheelTimer);
      viewport.removeEventListener("wheel", onWheel);
      delete viewport.dataset.ready;
      carousel.destroy();
      carouselRef.current = null;
    };
  }, [certificates.length, reduceMotion]);

  const viewableCertificates = certificates.filter(hasDocument);
  const activeIndex = viewableCertificates.findIndex(({ id }) => id === activeId);
  const activeCertificate = viewableCertificates[activeIndex];
  const press = reduceMotion ? undefined : { scale: 0.98 };

  function handleCarouselKeyDown(event) {
    if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    if (event.key === "ArrowLeft") carouselRef.current?.scrollPrev(reduceMotion);
    else carouselRef.current?.scrollNext(reduceMotion);
  }

  useEffect(() => {
    const viewer = viewerRef.current;

    if (activeId !== null && viewer && !viewer.open) {
      viewer.showModal();
      closeRef.current?.focus({ preventScroll: true });
    }
  }, [activeId]);

  function openViewer(event, id) {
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
    return <>{children}<p className={styles.empty}>No certificates yet.</p></>;
  }

  return (
    <div className={styles.gallery} role="region" aria-roledescription="carousel" aria-label="Certificates" data-reveal>
      {children}
      <div className={styles.viewport} ref={viewportRef} id={trackId}>
        <ul className={styles.list} role="list">
          {certificates.map((certificate) => {
            const sourceLabel = certificate.verificationUrl ? "Verify certificate" : "Open original document";

            return (
              <li className={styles.record} key={certificate.id}>
                <motion.div
                  className={styles.recordInner}
                  whileHover={reduceMotion ? undefined : { y: -2 }}
                  transition={hoverTransition}
                >
                  {certificate.thumbnail && (
                    <motion.button
                      type="button"
                      className={styles.media}
                      aria-haspopup="dialog"
                      aria-label={`Preview ${certificate.title}`}
                      whileTap={press}
                      transition={hoverTransition}
                      onClick={(event) => openViewer(event, certificate.id)}
                    >
                      <Image
                        src={certificate.thumbnail.src}
                        width={certificate.thumbnail.width}
                        height={certificate.thumbnail.height}
                        sizes="(max-width: 639px) 90vw, (max-width: 1000px) 45vw, 320px"
                        alt=""
                      />
                      <span className={styles.previewLabel} aria-hidden="true">
                        Preview <span className="link-arrow" data-direction="external" />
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
                            aria-label={`Preview ${certificate.title}`}
                            whileTap={press}
                            transition={hoverTransition}
                            onClick={(event) => openViewer(event, certificate.id)}
                          >
                            Preview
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
      </div>
      {canScroll && <div className={styles.carouselNav} role="group" aria-label="Certificate carousel controls" onKeyDown={handleCarouselKeyDown}>
        <span className={styles.viewerPosition} aria-live="polite" aria-atomic="true">
          <span className={styles.srOnly}>First visible certificate </span>{position + 1} / {certificates.length}
        </span>
        <button type="button" aria-label="Previous certificates" aria-controls={trackId}
          onClick={() => carouselRef.current?.scrollPrev(reduceMotion)}>
          <span className="link-arrow" data-direction="back" aria-hidden="true" />
        </button>
        <button type="button" aria-label="Next certificates" aria-controls={trackId}
          onClick={() => carouselRef.current?.scrollNext(reduceMotion)}>
          <span className="link-arrow" aria-hidden="true" />
        </button>
      </div>}

      {viewableCertificates.length > 0 && (
        <dialog
          className={styles.viewer}
          ref={viewerRef}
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
                      {previewState === "error" ? "Couldn’t load the preview." : "Loading preview…"}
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
