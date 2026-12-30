import React, { useState, useEffect } from "react";

interface ProductImageGalleryProps {
  images: string[];
  alt: string;
  size?: number;
  borderColor?: string;
}

export function ProductImageGallery({
  images,
  alt,
  size = 110,
  borderColor = "#e5e7eb",
}: ProductImageGalleryProps) {
  const validImages = images.filter(Boolean).slice(0, 4);
  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowLeft") {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev - 1 + validImages.length) % validImages.length
        );
      }
      if (e.key === "ArrowRight") {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % validImages.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIdx, validImages.length]);

  if (validImages.length === 0) return null;

  const safeIdx = activeIdx < validImages.length ? activeIdx : 0;
  const mainSrc = validImages[safeIdx] || validImages[0];

  return (
    <div style={{ flexShrink: 0 }}>
      <img
        src={mainSrc}
        alt={alt}
        onClick={() => setLightboxIdx(safeIdx)}
        title="Click to zoom"
        style={{
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: "10px",
          objectFit: "cover",
          border: `1px solid ${borderColor}`,
          cursor: "pointer",
          display: "block",
        }}
      />

      {validImages.length > 1 && (
        <div
          style={{
            display: "flex",
            gap: "6px",
            marginTop: "6px",
            flexWrap: "wrap",
            maxWidth: `${size}px`,
          }}
        >
          {validImages.map((src, idx) => (
            <button
              key={`${src}-${idx}`}
              type="button"
              onClick={() => {
                setActiveIdx(idx);
                setLightboxIdx(idx);
              }}
              style={{
                padding: 0,
                border:
                  idx === safeIdx
                    ? "2px solid #111827"
                    : `1px solid ${borderColor}`,
                borderRadius: "6px",
                overflow: "hidden",
                width: "30px",
                height: "30px",
                cursor: "pointer",
                background: "#fff",
              }}
            >
              <img
                src={src}
                alt={`${alt} ${idx + 1}`}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  display: "block",
                }}
              />
            </button>
          ))}
        </div>
      )}

      {lightboxIdx !== null && validImages[lightboxIdx] && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxIdx(null)}
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0,0,0,0.78)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
            padding: "24px",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              gap: "12px",
              maxWidth: "92vw",
              maxHeight: "88vh",
            }}
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close"
              style={{
                position: "absolute",
                top: "-14px",
                right: "-14px",
                width: "32px",
                height: "32px",
                borderRadius: "999px",
                border: "none",
                backgroundColor: "#ffffff",
                color: "#111827",
                fontSize: "18px",
                fontWeight: 700,
                cursor: "pointer",
                boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
              }}
            >
              ×
            </button>

            {validImages.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightboxIdx(
                    (lightboxIdx - 1 + validImages.length) % validImages.length
                  )
                }
                aria-label="Previous photo"
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "999px",
                  border: "none",
                  backgroundColor: "rgba(255,255,255,0.9)",
                  color: "#111827",
                  fontSize: "20px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                ‹
              </button>
            )}

            <img
              src={validImages[lightboxIdx]}
              alt={`${alt} ${lightboxIdx + 1}`}
              style={{
                maxWidth: "80vw",
                maxHeight: "82vh",
                borderRadius: "12px",
                objectFit: "contain",
                backgroundColor: "#ffffff",
              }}
            />

            {validImages.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightboxIdx((lightboxIdx + 1) % validImages.length)
                }
                aria-label="Next photo"
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "999px",
                  border: "none",
                  backgroundColor: "rgba(255,255,255,0.9)",
                  color: "#111827",
                  fontSize: "20px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                ›
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
