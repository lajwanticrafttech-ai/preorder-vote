import React from "react";
import { PostVoteResults } from "./PostVoteResults";
import type { TemplatePreviewProps } from "./types";

import { PLAN_THEMES } from "~/config/themes.config";
const theme = PLAN_THEMES.pro;
const SIZES = ["S", "M", "L", "XL"];
const COLORS = ["Black", "Olive", "Sand"];

export function VipEarlyAccessTemplate({
  hasVoted,
  stats,
  selectedSize,
  selectedColor,
  email,
  depositAmount,
  productName,
  countdownText,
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
        backgroundColor: theme.darkBg,
        color: "#ffffff",
        borderRadius: "14px",
        border: `1px solid ${theme.primary}`,
        padding: "20px",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "10px",
          flexWrap: "wrap",
          gap: "8px",
        }}
      >
        <span
          style={{
            fontSize: "11px",
            fontWeight: 700,
            padding: "4px 10px",
            borderRadius: "999px",
            backgroundColor: theme.accent,
            color: theme.darkBg,
          }}
        >
          {statusBadge || "VIP EARLY ACCESS"}
        </span>
        <span style={{ fontSize: "12px", fontWeight: 600, color: "#92400e" }}>
          {countdownText || "Closes in 18h : 42m"}
        </span>
      </div>

      <div style={{ fontSize: "19px", fontWeight: 800, color: "#ffffff" }}>
        {productName || "Italian Suede Bomber — VIP Preorder"}
      </div>
      <div style={{ fontSize: "13px", color: theme.lightBg, marginTop: "4px" }}>
        {subtitleText ||
          "Vote free or reserve your spot with a $5 refundable deposit. Share to unlock 15% off & early access."}
      </div>

      <div
        style={{
          display: "flex",
          gap: "8px",
          flexWrap: "wrap",
          marginTop: "14px",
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
                selectedSize === s ? "1.5px solid #b45309" : "1px solid #fcd34d",
              backgroundColor: selectedSize === s ? "#b45309" : "#ffffff",
              color: selectedSize === s ? "#ffffff" : "#78350f",
              fontSize: "12px",
              fontWeight: 700,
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
                  ? "1.5px solid #b45309"
                  : "1px solid #fcd34d",
              backgroundColor: selectedColor === c ? "#fef3c7" : "#ffffff",
              color: "#78350f",
              fontSize: "12px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {c}
          </button>
        ))}
      </div>

      <div
        style={{
          display: "flex",
          gap: "8px",
          alignItems: "center",
          marginBottom: "12px",
          fontSize: "12px",
          flexWrap: "wrap",
        }}
      >
        <span style={{ fontWeight: 600, color: theme.lightBg }}>Option:</span>
        {([0, 5] as const).map((amt) => (
          <button
            key={amt}
            type="button"
            onClick={() => onChangeDeposit(amt)}
            style={{
              padding: "6px 12px",
              borderRadius: "6px",
              border:
                depositAmount === amt
                  ? `1.5px solid ${theme.accent}`
                  : "1px solid #fcd34d",
              backgroundColor: depositAmount === amt ? theme.accent : "#ffffff",
              color: depositAmount === amt ? theme.darkBg : "#78350f",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {amt === 0
              ? "Free Vote ($0)"
              : "$5 VIP Deposit (Refundable if goal missed)"}
          </button>
        ))}
      </div>

      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
        <input
          type="email"
          value={email}
          onChange={(e) => onChangeEmail(e.target.value)}
          placeholder="VIP email or phone"
          style={{
            flex: 1,
            minWidth: "180px",
            padding: "10px 12px",
            borderRadius: "8px",
            border: "1px solid #fcd34d",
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
            backgroundColor: theme.accent,
            color: theme.darkBg,
            fontSize: "13px",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          {hasVoted ? "VIP Unlocked ✓" : "Vote & Unlock VIP"}
        </button>
      </div>

      <div
        style={{
          marginTop: "12px",
          padding: "10px 12px",
          borderRadius: "8px",
          backgroundColor: "rgba(250, 204, 21, 0.14)",
          border: `1px solid ${theme.accent}`,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "8px",
          fontSize: "12px",
          color: "#FEF3C7",
        }}
      >
        <span>
          🎁 <strong>Share with 2 friends &rarr; Get 15% Off + Priority Early Access</strong>
        </span>
        <div style={{ display: "flex", gap: "6px" }}>
          <button
            type="button"
            style={{
              padding: "4px 8px",
              borderRadius: "6px",
              border: `1px solid ${theme.accent}`,
              backgroundColor: theme.accent,
              color: theme.darkBg,
              fontSize: "11px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Copy Referral Link
          </button>
          <button
            type="button"
            style={{
              padding: "4px 8px",
              borderRadius: "6px",
              border: `1px solid ${theme.accent}`,
              backgroundColor: "transparent",
              color: theme.accent,
              fontSize: "11px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Share on WhatsApp
          </button>
        </div>
      </div>

      <PostVoteResults
        hasVoted={hasVoted}
        stats={stats}
        selectedSize={selectedSize}
        selectedColor={selectedColor}
        accentColor={theme.primary}
        showSharePrompt={true}
      />
    </div>
  );
}
