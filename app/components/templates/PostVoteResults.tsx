import React from "react";
import type { MockVoteStats } from "~/config/templates.config";

interface PostVoteResultsProps {
  hasVoted: boolean;
  stats: MockVoteStats;
  selectedSize?: string;
  selectedColor?: string;
  accentColor?: string;
  showSharePrompt?: boolean;
}

export function PostVoteResults({
  hasVoted,
  stats,
  selectedSize,
  selectedColor,
  accentColor = "#111827",
  showSharePrompt = false,
}: PostVoteResultsProps) {
  if (!hasVoted) {
    return (
      <div
        style={{
          marginTop: "16px",
          padding: "14px 16px",
          borderRadius: "10px",
          border: "1px dashed #d1d5db",
          backgroundColor: "#f9fafb",
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontSize: "13px",
            fontWeight: 600,
            color: "#374151",
            marginBottom: "4px",
          }}
        >
          Live Results Hidden (Anti-Bias Mode)
        </div>
        <div style={{ fontSize: "12px", color: "#6b7280" }}>
          Vote to unlock live results &amp; see if your size is winning
        </div>
      </div>
    );
  }

  const moqPercent = Math.min(
    100,
    Math.round((stats.totalVotes / stats.moqGoal) * 100)
  );
  const sizes = stats.variants.filter((v) => v.group === "size");
  const colors = stats.variants.filter((v) => v.group === "color");

  const sizeTotal = sizes.reduce((sum, v) => sum + v.votes, 0) || 1;
  const colorTotal = colors.reduce((sum, v) => sum + v.votes, 0) || 1;

  return (
    <div
      style={{
        marginTop: "16px",
        padding: "16px",
        borderRadius: "10px",
        border: "1px solid #e5e7eb",
        backgroundColor: "#ffffff",
        transition: "all 0.25s ease",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "6px",
        }}
      >
        <span style={{ fontSize: "13px", fontWeight: 700, color: "#111827" }}>
          MOQ Goal Progress
        </span>
        <span style={{ fontSize: "12px", fontWeight: 600, color: accentColor }}>
          {stats.totalVotes} / {stats.moqGoal} votes ({moqPercent}%)
        </span>
      </div>

      <div
        style={{
          height: "8px",
          borderRadius: "999px",
          backgroundColor: "#e5e7eb",
          overflow: "hidden",
          marginBottom: "14px",
        }}
      >
        <div
          style={{
            width: `${moqPercent}%`,
            height: "100%",
            backgroundColor: accentColor,
            borderRadius: "999px",
            transition: "width 0.35s ease",
          }}
        />
      </div>

      {sizes.length > 0 && (
        <div style={{ marginBottom: colors.length > 0 ? "14px" : "0" }}>
          <div
            style={{
              fontSize: "12px",
              fontWeight: 600,
              color: "#4b5563",
              marginBottom: "8px",
            }}
          >
            Size Demand Breakdown
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            {sizes.map((variant) => {
              const pct = Math.round((variant.votes / sizeTotal) * 100);
              const isSelected = selectedSize === variant.label;
              return (
                <div key={variant.id}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: "12px",
                      marginBottom: "2px",
                      fontWeight: isSelected ? 700 : 500,
                      color: isSelected ? accentColor : "#374151",
                    }}
                  >
                    <span>
                      Size {variant.label} {isSelected ? "(Your Vote)" : ""}
                    </span>
                    <span>
                      {pct}% ({variant.votes})
                    </span>
                  </div>
                  <div
                    style={{
                      height: "6px",
                      borderRadius: "999px",
                      backgroundColor: "#f3f4f6",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${pct}%`,
                        height: "100%",
                        backgroundColor: isSelected ? accentColor : "#9ca3af",
                        borderRadius: "999px",
                        transition: "width 0.35s ease",
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {colors.length > 0 && (
        <div>
          <div
            style={{
              fontSize: "12px",
              fontWeight: 600,
              color: "#4b5563",
              marginBottom: "8px",
            }}
          >
            Color Demand Breakdown
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            {colors.map((variant) => {
              const pct = Math.round((variant.votes / colorTotal) * 100);
              const isSelected = selectedColor === variant.label;
              return (
                <div key={variant.id}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: "12px",
                      marginBottom: "2px",
                      fontWeight: isSelected ? 700 : 500,
                      color: isSelected ? accentColor : "#374151",
                    }}
                  >
                    <span>
                      {variant.label} {isSelected ? "(Your Vote)" : ""}
                    </span>
                    <span>
                      {pct}% ({variant.votes})
                    </span>
                  </div>
                  <div
                    style={{
                      height: "6px",
                      borderRadius: "999px",
                      backgroundColor: "#f3f4f6",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${pct}%`,
                        height: "100%",
                        backgroundColor: isSelected ? accentColor : "#9ca3af",
                        borderRadius: "999px",
                        transition: "width 0.35s ease",
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {showSharePrompt && (
        <div
          style={{
            marginTop: "14px",
            padding: "10px 12px",
            borderRadius: "8px",
            backgroundColor: "#fef3c7",
            border: "1px solid #fde68a",
            fontSize: "12px",
            color: "#92400e",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <span>
            <strong>Help hit the MOQ!</strong> Share your vote for VIP early
            access.
          </span>
          <button
            type="button"
            style={{
              padding: "4px 10px",
              borderRadius: "6px",
              border: "none",
              backgroundColor: "#b45309",
              color: "#ffffff",
              fontSize: "11px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Copy Share Link
          </button>
        </div>
      )}
    </div>
  );
}
