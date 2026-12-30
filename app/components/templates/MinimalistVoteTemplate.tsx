import React from "react";
import { PostVoteResults } from "./PostVoteResults";
import { ProductImageGallery } from "./ProductImageGallery";
import type { TemplatePreviewProps } from "./types";

import { PLAN_THEMES } from "~/config/themes.config";
const theme = PLAN_THEMES.free;
const SIZES = ["S", "M", "L", "XL"];

const DEFAULT_HOODIE_IMAGE =
  "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=400&q=80";

export function MinimalistVoteTemplate({
  hasVoted,
  stats,
  selectedSize,
  email,
  productImage,
  productImages,
  customSizes,
  productName,
  statusBadge,
  subtitleText,
  onSelectSize,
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
      <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
        <ProductImageGallery
          images={
            productImages && productImages.length > 0
              ? productImages
              : [productImage || DEFAULT_HOODIE_IMAGE]
          }
          alt={productName || "Heavyweight Boxy Hoodie"}
          size={120}
          borderColor={theme.border}
        />
        <div style={{ flex: 1, minWidth: "200px" }}>
          <div style={{ fontSize: "11px", color: "#6b7280", fontWeight: 600 }}>
            {statusBadge || "PREORDER CONCEPT"}
          </div>
          <div
            style={{
              fontSize: "18px",
              fontWeight: 700,
              color: "#111827",
              marginTop: "2px",
            }}
          >
            {productName || "Heavyweight Boxy Hoodie"}
          </div>
          <div style={{ fontSize: "13px", color: "#4b5563", marginTop: "4px" }}>
            {subtitleText || "Vote for your size to help us greenlight this production run."}
          </div>

          <div style={{ marginTop: "12px" }}>
            <div
              style={{
                fontSize: "12px",
                fontWeight: 600,
                color: "#374151",
                marginBottom: "6px",
              }}
            >
              Select Size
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
                      border: active
                        ? `1.5px solid ${theme.primary}`
                        : `1px solid ${theme.border}`,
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
        </div>
      </div>

      <div
        style={{
          marginTop: "16px",
          display: "flex",
          gap: "8px",
          flexWrap: "wrap",
        }}
      >
        <input
          type="email"
          value={email}
          onChange={(e) => onChangeEmail(e.target.value)}
          placeholder="Enter your email for launch alert"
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
          {hasVoted ? "Vote Submitted ✓" : "Submit Free Vote"}
        </button>
      </div>

      <PostVoteResults
        hasVoted={hasVoted}
        stats={stats}
        selectedSize={selectedSize}
        accentColor={theme.primary}
      />
    </div>
  );
}
