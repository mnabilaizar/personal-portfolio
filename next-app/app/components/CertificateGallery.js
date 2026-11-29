"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import styles from "./CertificateGallery.module.css";

const fullDate = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "long",
  timeZone: "UTC",
});

const monthAndYear = new Intl.DateTimeFormat("id-ID", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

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

  useEffect(() => {
    const viewer = viewerRef.current;

    if (activeId !== null && viewer && !viewer.open) {
      viewer.showModal();
      closeRef.current?.focus();
    }
  }, [activeId]);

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
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
    const atEdge = start.edge === -1 ? track.scrollLeft <= 2 : track.scrollLeft >= end - 2;
    if (atEdge && dx * -start.edge > 48 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      moveGallery(start.edge);
    }
  }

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
    return <>{children}<p className={styles.empty}>Belum ada sertifikat untuk ditampilkan.</p></>;
  }

  return (
    <div className={styles.gallery}>
      <div className={styles.galleryHeader}>
        {children}
        {certificates.length > 1 && (
          <div className={styles.galleryControls} role="group" aria-label="Navigasi galeri sertifikat">
            <button
              type="button"
              className={styles.arrow}
              data-direction="previous"
              aria-label="Geser ke sertifikat sebelumnya"
              aria-controls={trackId}
              onClick={() => moveGallery(-1)}
            />
            <button
              type="button"
              className={styles.arrow}
              aria-label="Geser ke sertifikat berikutnya"
              aria-controls={trackId}
              onClick={() => moveGallery(1)}
            />
          </div>
        )}
      </div>
      <ul
        id={trackId}
        className={styles.list}
        aria-label="Daftar sertifikat"
        role="list"
        ref={trackRef}
        tabIndex={certificates.length > 1 ? 0 : undefined}
        onKeyDown={handleGalleryKeyDown}
        onTouchStart={rememberSwipe}
        onTouchEnd={finishSwipe}
        onTouchCancel={() => { touchStartRef.current = null; }}
      >
        {certificates.map((certificate) => (
          <li className={styles.record} key={certificate.id}>
            {certificate.thumbnail && (
              <div className={styles.media}>
                <Image
                  src={certificate.thumbnail.src}
                  width={certificate.thumbnail.width}
                  height={certificate.thumbnail.height}
                  sizes="(max-width: 640px) 76vw, (max-width: 950px) 42vw, 430px"
                  alt=""
                />
              </div>
            )}
            <div className={styles.credential}>
              <h3 className={styles.credentialTitle}><CertificateTitle title={certificate.title} /></h3>
              <div className={styles.cardFooter}>
                <p className={styles.details}>
                  {certificate.issuer && <span>{certificate.issuer}</span>}
                  <CertificateDate date={certificate.date} />
                </p>
                <div className={styles.cardActions}>
                  {hasDocument(certificate) && (
                    <button
                      type="button"
                      className={styles.action}
                      aria-haspopup="dialog"
                      aria-label={`Lihat sertifikat ${certificate.title}`}
                      onClick={(event) => openViewer(event, certificate.id)}
                    >
                      Lihat sertifikat
                    </button>
                  )}
                  {(certificate.verificationUrl || certificate.documentUrl) && (
                    <a
                      className={styles.action}
                      href={certificate.verificationUrl || certificate.documentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${certificate.verificationUrl ? "Verifikasi sertifikat" : "Buka dokumen asli"} ${certificate.title}`}
                    >
                      {certificate.verificationUrl ? "Verifikasi" : "Dokumen asli"}
                    </a>
                  )}
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>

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
                  Tutup
                </button>
              </div>

              {activeCertificate.thumbnail && (
                <div className={styles.preview}>
                  {previewState !== "loaded" && (
                    <p className={styles.previewStatus} role="status">
                      {previewState === "error" ? "Pratinjau gagal dimuat." : "Memuat pratinjau…"}
                    </p>
                  )}
                  <Image
                    key={activeCertificate.id}
                    src={activeCertificate.thumbnail.src}
                    width={activeCertificate.thumbnail.width}
                    height={activeCertificate.thumbnail.height}
                    sizes="(max-width: 800px) 90vw, 770px"
                    alt={activeCertificate.thumbnail.alt || `Pratinjau ${activeCertificate.title}`}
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
                      Buka dokumen asli
                    </a>
                  )}
                  {activeCertificate.verificationUrl && (
                    <a
                      href={activeCertificate.verificationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-viewer-link="verificationUrl"
                    >
                      Verifikasi sertifikat
                    </a>
                  )}
                </div>
              )}

              {viewableCertificates.length > 1 && (
                <nav className={styles.viewerNav} aria-label="Navigasi sertifikat">
                  <button type="button" className={styles.control} onClick={() => moveViewer(-1)}>
                    Sebelumnya
                  </button>
                  <p className={styles.viewerPosition} aria-live="polite" aria-atomic="true">
                    <span className={styles.srOnly}>{activeCertificate.title}. </span>
                    {activeIndex + 1} dari {viewableCertificates.length}
                  </p>
                  <button type="button" className={styles.control} onClick={() => moveViewer(1)}>
                    Berikutnya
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
