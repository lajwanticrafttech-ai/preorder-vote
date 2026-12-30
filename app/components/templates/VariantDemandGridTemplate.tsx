import React from "react";
import { PostVoteResults } from "./PostVoteResults";
import { ProductImageGallery } from "./ProductImageGallery";
import type { TemplatePreviewProps } from "./types";

import { PLAN_THEMES } from "~/config/themes.config";
const theme = PLAN_THEMES.growth;
const SIZES = ["S", "M", "L", "XL"];
const COLORS = [
  { label: "Black", hex: "#111827" },
  { label: "Olive", hex: "#4d7c0f" },
  { label: "Sand", hex: "#d6d3d1" },
];

export function VariantDemandGridTemplate({
  hasVoted,
  stats,
  selectedSize,
  selectedColor,
  email,
  productImage,
  productImages,
  customSizes,
  customColors,
  productName,
  countdownText,
  statusBadge,
  subtitleText,
  onSelectSize,
  onSelectColor,
  onChangeEmail,
  onSubmitVote,
}: TemplatePreviewProps) {
  return (
    <div
      style={{
        fontFamily: "Inter, system-ui, sans-serif",
        backgroundColor: theme.cardBg,
        borderRadius: "12px",
        border: `1px solid ${theme.border}`,
        padding: "20px",
      }}
    >
      <div
        style={{
          display: "flex",
          gap: "14px",
          alignItems: "flex-start",
          marginBottom: "14px",
          flexWrap: "wrap",
        }}
      >
        {(productImages?.length || productImage) && (
          <ProductImageGallery
            images={
              productImages && productImages.length > 0
                ? productImages
                : productImage
                  ? [productImage]
                  : []
            }
            alt={productName || "Merino Knit Polo"}
            size={88}
            borderColor={theme.border}
          />
        )}

        <div style={{ flex: 1, minWidth: "180px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "8px",
              flexWrap: "wrap",
            }}
          >
            <span
              style={{
                fontSize: "11px",
                fontWeight: 700,
                color: theme.primary,
                letterSpacing: "0.05em",
              }}
            >
              {statusBadge || "VARIANT DEMAND POLL"}
            </span>
            {countdownText && (
              <span
                style={{
                  fontSize: "11px",
                  fontWeight: 600,
                  padding: "2px 8px",
                  borderRadius: "999px",
                  backgroundColor: theme.lightBg,
                  color: theme.text,
                }}
              >
                {countdownText}
              </span>
            )}
          </div>
          <div
            style={{
              fontSize: "18px",
              fontWeight: 700,
              color: "#111827",
              marginTop: "4px",
              marginBottom: subtitleText ? "4px" : "0",
            }}
          >
            {productName || "Merino Knit Polo — Pick Size & Color"}
          </div>
          {subtitleText && (
            <div style={{ fontSize: "13px", color: "#4b5563" }}>
              {subtitleText}
            </div>
          )}
        </div>
      </div>

      <div style={{ marginBottom: "12px" }}>
        <div
          style={{
            fontSize: "12px",
            fontWeight: 600,
            color: "#374151",
            marginBottom: "6px",
          }}
        >
          Colorway: {selectedColor}
        </div>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          {(customColors && customColors.length > 0 ? customColors : COLORS).map((c) => {
            const active = selectedColor === c.label;
            return (
              <button
                key={c.label}
                type="button"
                onClick={() => onSelectColor(c.label)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "6px 12px",
                  borderRadius: "999px",
                  border: active ? `2px solid ${theme.primary}` : `1px solid ${theme.border}`,
                  backgroundColor: active ? theme.lightBg : "#ffffff",
                  fontSize: "12px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                <span
                  style={{
                    width: "12px",
                    height: "12px",
                    borderRadius: "999px",
                    backgroundColor: c.hex,
                    border: "1px solid #9ca3af",
                  }}
                />
                {c.label}
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ marginBottom: "14px" }}>
        <div
          style={{
            fontSize: "12px",
            fontWeight: 600,
            color: "#374151",
            marginBottom: "6px",
          }}
        >
          Size: {selectedSize}
        </div>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          {(customSizes && customSizes.length > 0 ? customSizes : SIZES).map((size) => {
            const active = selectedSize === size;
            return (
              <button
                key={size}
                type="button"
                onClick={() => onSelectSize(size)}
                style={{
                  padding: "6px 14px",
                  borderRadius: "6px",
                  border: active ? `1.5px solid ${theme.primary}` : `1px solid ${theme.border}`,
                  backgroundColor: active ? theme.primary : "#ffffff",
                  color: active ? "#ffffff" : theme.text,
                  fontSize: "13px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {size}
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
        <input
          type="email"
          value={email}
          onChange={(e) => onChangeEmail(e.target.value)}
          placeholder="Email or SMS for restock alert"
          style={{
            flex: 1,
            minWidth: "180px",
            padding: "10px 12px",
            borderRadius: "8px",
            border: "1px solid #d1d5db",
            fontSize: "13px",
          }}
        />
        <button
          type="button"
          onClick={onSubmitVote}
          style={{
            padding: "10px 18px",
            borderRadius: "8px",
            border: "none",
            backgroundColor: theme.primary,
            color: "#ffffff",
            fontSize: "13px",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          {hasVoted ? "Vote Recorded ✓" : "Vote & See Demand"}
        </button>
      </div>

      <PostVoteResults
        hasVoted={hasVoted}
        stats={stats}
        selectedSize={selectedSize}
        selectedColor={selectedColor}
        accentColor={theme.primary}
      />
    </div>
  );
}
