import React from "react";
import { PostVoteResults } from "./PostVoteResults";
import { ProductImageGallery } from "./ProductImageGallery";
import type { TemplatePreviewProps } from "./types";

import { PLAN_THEMES } from "~/config/themes.config";
const theme = PLAN_THEMES.free;
const SIZES = ["S", "M", "L", "XL"];

const DEFAULT_JACKET_IMAGE =
  "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=400&q=80";

export function StreetwearDropTemplate({
  hasVoted,
  stats,
  selectedSize,
  email,
  productImage,
  productImages,
  productName,
  countdownText,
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
        backgroundColor: "#18181b",
        color: "#fafafa",
        borderRadius: "14px",
        padding: "20px",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "8px",
          marginBottom: "14px",
        }}
      >
        <span
          style={{
            fontSize: "11px",
            fontWeight: 700,
            letterSpacing: "0.08em",
            padding: "4px 10px",
            borderRadius: "999px",
            backgroundColor: theme.lightBg,
            color: theme.text,
          }}
        >
          {statusBadge || "DROP 04 • VOTING LIVE"}
        </span>
        <span style={{ fontSize: "12px", fontWeight: 600, color: "#d4d4d8" }}>
          {countdownText || "Ends in 02d : 14h : 38m"}
        </span>
      </div>

      <div
        style={{
          display: "flex",
          gap: "14px",
          alignItems: "center",
          marginBottom: "14px",
          flexWrap: "wrap",
        }}
      >
        <ProductImageGallery
          images={
            productImages && productImages.length > 0
              ? productImages
              : [productImage || DEFAULT_JACKET_IMAGE]
          }
          alt={productName || "Washed Cargo Jacket"}
          size={88}
          borderColor="#3f3f46"
        />
        <div style={{ flex: 1, minWidth: "180px" }}>
          <div style={{ fontSize: "20px", fontWeight: 800, marginBottom: "4px" }}>
            {productName || "Washed Cargo Jacket — Limited Run"}
          </div>
          <div style={{ fontSize: "13px", color: "#a1a1aa" }}>
            {subtitleText || `Target MOQ: ${stats.moqGoal} units. Cast your vote to unlock live demand.`}
          </div>
        </div>
      </div>

      <div style={{ display: "flex", gap: "8px", marginBottom: "14px" }}>
        {SIZES.map((size) => {
          const active = selectedSize === size;
          return (
            <button
              key={size}
              type="button"
              onClick={() => onSelectSize(size)}
              style={{
                flex: 1,
                padding: "8px",
                borderRadius: "8px",
                border: active ? `2px solid ${theme.accent}` : "1px solid #3f3f46",
                backgroundColor: active ? theme.primary : "#27272a",
                color: active ? "#ffffff" : "#fafafa",
                fontWeight: 700,
                fontSize: "13px",
                cursor: "pointer",
              }}
            >
              {size}
            </button>
          );
        })}
      </div>

      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
        <input
          type="email"
          value={email}
          onChange={(e) => onChangeEmail(e.target.value)}
          placeholder="Email for drop access"
          style={{
            flex: 1,
            minWidth: "180px",
            padding: "10px 12px",
            borderRadius: "8px",
            border: "1px solid #3f3f46",
            backgroundColor: "#27272a",
            color: "#fafafa",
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
            fontWeight: 800,
            fontSize: "13px",
            cursor: "pointer",
          }}
        >
          {hasVoted ? "Voted ✓" : "Cast Drop Vote"}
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
