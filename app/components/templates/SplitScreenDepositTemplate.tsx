import React from "react";
import { PostVoteResults } from "./PostVoteResults";
import type { TemplatePreviewProps } from "./types";

import { PLAN_THEMES } from "~/config/themes.config";
const theme = PLAN_THEMES.pro;
const SIZES = ["S", "M", "L", "XL"];
const COLORS = ["Black", "Olive", "Sand"];

export function SplitScreenDepositTemplate({
  hasVoted,
  stats,
  selectedSize,
  selectedColor,
  email,
  depositAmount,
  productName,
  statusBadge,
  subtitleText,
  onSelectSize,
  onSelectColor,
  onChangeEmail,
  onChangeDeposit,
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
          fontSize: "11px",
          fontWeight: 700,
          color: theme.primary,
          letterSpacing: "0.05em",
        }}
      >
        {statusBadge || "DUAL-CTA PREORDER RESERVATION"}
      </div>
      <div
        style={{
          fontSize: "18px",
          fontWeight: 700,
          color: "#111827",
          marginTop: "2px",
          marginBottom: subtitleText ? "4px" : "12px",
        }}
      >
        {productName || "Selvedge Denim Overshirt"}
      </div>
      {subtitleText && (
        <div style={{ fontSize: "13px", color: "#4b5563", marginBottom: "12px" }}>
          {subtitleText}
        </div>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "10px",
          marginBottom: "14px",
        }}
      >
        <button
          type="button"
          onClick={() => onChangeDeposit(0)}
          style={{
            textAlign: "left",
            padding: "12px",
            borderRadius: "10px",
            border:
              depositAmount === 0 ? "2px solid #6d28d9" : "1px solid #d1d5db",
            backgroundColor: depositAmount === 0 ? "#f5f3ff" : "#ffffff",
            cursor: "pointer",
          }}
        >
          <div style={{ fontSize: "13px", fontWeight: 700, color: "#111827" }}>
            Free Vote ($0)
          </div>
          <div style={{ fontSize: "11px", color: "#6b7280", marginTop: "2px" }}>
            Get notified when production starts
          </div>
        </button>

        <button
          type="button"
          onClick={() => onChangeDeposit(depositAmount === 10 ? 10 : 5)}
          style={{
            textAlign: "left",
            padding: "12px",
            borderRadius: "10px",
            border:
              depositAmount > 0 ? "2px solid #6d28d9" : "1px solid #d1d5db",
            backgroundColor: depositAmount > 0 ? "#f5f3ff" : "#ffffff",
            cursor: "pointer",
          }}
        >
          <div style={{ fontSize: "13px", fontWeight: 700, color: "#6d28d9" }}>
            Refundable Deposit (${depositAmount > 0 ? depositAmount : 5})
          </div>
          <div style={{ fontSize: "11px", color: "#6b7280", marginTop: "2px" }}>
            Lock in first-batch priority + 100% refundable
          </div>
        </button>
      </div>

      {depositAmount > 0 && (
        <div
          style={{
            display: "flex",
            gap: "8px",
            alignItems: "center",
            marginBottom: "12px",
            fontSize: "12px",
          }}
        >
          <span style={{ fontWeight: 600, color: "#4b5563" }}>
            Deposit Tier:
          </span>
          {([5, 10] as const).map((amt) => (
            <button
              key={amt}
              type="button"
              onClick={() => onChangeDeposit(amt)}
              style={{
                padding: "4px 10px",
                borderRadius: "6px",
                border:
                  depositAmount === amt
                    ? "1.5px solid #6d28d9"
                    : "1px solid #d1d5db",
                backgroundColor: depositAmount === amt ? "#6d28d9" : "#ffffff",
                color: depositAmount === amt ? "#ffffff" : "#374151",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              ${amt}
            </button>
          ))}
        </div>
      )}

      <div
        style={{
          display: "flex",
          gap: "8px",
          flexWrap: "wrap",
          marginBottom: "12px",
        }}
      >
        {SIZES.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => onSelectSize(s)}
            style={{
              padding: "6px 12px",
              borderRadius: "6px",
              border:
                selectedSize === s ? "1.5px solid #6d28d9" : "1px solid #d1d5db",
              backgroundColor: selectedSize === s ? "#6d28d9" : "#ffffff",
              color: selectedSize === s ? "#ffffff" : "#374151",
              fontSize: "12px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {s}
          </button>
        ))}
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
                  ? "1.5px solid #6d28d9"
                  : "1px solid #d1d5db",
              backgroundColor: selectedColor === c ? "#f5f3ff" : "#ffffff",
              color: selectedColor === c ? "#6d28d9" : "#374151",
              fontSize: "12px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {c}
          </button>
        ))}
      </div>

      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
        <input
          type="email"
          value={email}
          onChange={(e) => onChangeEmail(e.target.value)}
          placeholder="Email for reservation receipt"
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
          {hasVoted
            ? "Submitted ✓"
            : depositAmount > 0
              ? `Reserve ($${depositAmount} Deposit)`
              : "Submit Free Vote"}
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
