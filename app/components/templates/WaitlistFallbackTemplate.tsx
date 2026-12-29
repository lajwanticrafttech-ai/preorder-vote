import React from "react";
import { PostVoteResults } from "./PostVoteResults";
import type { TemplatePreviewProps } from "./types";

const SIZES = ["S", "M", "L", "XL"];
const COLORS = ["Black", "Olive", "Sand"];

export function WaitlistFallbackTemplate({
  hasVoted,
  stats,
  selectedSize,
  selectedColor,
  email,
  productName,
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
        backgroundColor: "#ffffff",
        borderRadius: "12px",
        border: "1px solid #dbeafe",
        padding: "20px",
      }}
    >
      <div
        style={{
          padding: "10px 12px",
          borderRadius: "8px",
          backgroundColor: "#eff6ff",
          border: "1px solid #bfdbfe",
          color: "#1e40af",
          fontSize: "12px",
          fontWeight: 600,
          marginBottom: "14px",
        }}
      >
        {statusBadge || "Goal Missed = Auto 15% Off Discount Code sent to all voters!"}
      </div>

      <div style={{ fontSize: "18px", fontWeight: 700, color: "#111827" }}>
        {productName || "Technical Windbreaker — Vote to Produce"}
      </div>
      <div style={{ fontSize: "13px", color: "#4b5563", marginTop: "4px" }}>
        {subtitleText || `Zero risk: if we don't hit ${stats.moqGoal} votes, you automatically get 15% off your next order.`}
      </div>

      <div
        style={{
          display: "flex",
          gap: "12px",
          flexWrap: "wrap",
          marginTop: "14px",
          marginBottom: "14px",
        }}
      >
        <div>
          <div style={{ fontSize: "12px", fontWeight: 600, marginBottom: "4px" }}>
            Size
          </div>
          <div style={{ display: "flex", gap: "6px" }}>
            {SIZES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onSelectSize(s)}
                style={{
                  padding: "6px 12px",
                  borderRadius: "6px",
                  border:
                    selectedSize === s
                      ? "1.5px solid #1d4ed8"
                      : "1px solid #d1d5db",
                  backgroundColor: selectedSize === s ? "#1d4ed8" : "#ffffff",
                  color: selectedSize === s ? "#ffffff" : "#374151",
                  fontSize: "12px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div style={{ fontSize: "12px", fontWeight: 600, marginBottom: "4px" }}>
            Color
          </div>
          <div style={{ display: "flex", gap: "6px" }}>
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => onSelectColor(c)}
                style={{
                  padding: "6px 12px",
                  borderRadius: "6px",
                  border:
                    selectedColor === c
                      ? "1.5px solid #1d4ed8"
                      : "1px solid #d1d5db",
                  backgroundColor: selectedColor === c ? "#eff6ff" : "#ffffff",
                  color: selectedColor === c ? "#1d4ed8" : "#374151",
                  fontSize: "12px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
        <input
          type="email"
          value={email}
          onChange={(e) => onChangeEmail(e.target.value)}
          placeholder="Enter email for vote + backup 15% code"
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
            backgroundColor: "#1d4ed8",
            color: "#ffffff",
            fontSize: "13px",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          {hasVoted ? "Waitlist Joined ✓" : "Vote & Join Waitlist"}
        </button>
      </div>

      <PostVoteResults
        hasVoted={hasVoted}
        stats={stats}
        selectedSize={selectedSize}
        selectedColor={selectedColor}
        accentColor="#1d4ed8"
      />
    </div>
  );
}
