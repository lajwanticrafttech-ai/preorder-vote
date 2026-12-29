import type { PlanTier } from "~/context/MockPlanContext";

export type TemplateCategory = "Free Vote" | "Variant Poll" | "Paid Deposit";

export type PreviewComponentKey =
  | "minimalist-free-vote"
  | "streetwear-drop-countdown"
  | "variant-demand-grid"
  | "waitlist-fallback-discount"
  | "split-screen-paid-deposit"
  | "vip-early-access-drop";

export interface MockVariantVote {
  id: string;
  label: string;
  group: "size" | "color";
  votes: number;
}

export interface MockVoteStats {
  totalVotes: number;
  moqGoal: number;
  variants: MockVariantVote[];
}

export interface TemplateDefaultPreview {
  productName: string;
  countdownText: string;
  statusBadge: string;
  subtitleText: string;
  imageUrl: string;
}

export interface TemplateConfig {
  id: string;
  name: string;
  description: string;
  requiredPlan: PlanTier;
  category: TemplateCategory;
  features: string[];
  previewComponentKey: PreviewComponentKey;
  accentColor: string;
  thumbnailTagline: string;
  defaultPreview: TemplateDefaultPreview;
  defaultMockVotes: MockVoteStats;
}

export const TEMPLATES_REGISTRY: TemplateConfig[] = [
  {
    id: "minimalist-free-vote",
    name: "Minimalist Free Vote Poll",
    description:
      "Clean product page embed with size selector, email capture, and post-vote percentage reveal.",
    requiredPlan: "free",
    category: "Free Vote",
    features: [
      "Anti-bias post-vote percentage reveal",
      "Size selector pills (S, M, L, XL)",
      "Email capture for launch notification",
      "Overall MOQ goal progress bar",
    ],
    previewComponentKey: "minimalist-free-vote",
    accentColor: "#16A34A",
    thumbnailTagline: "Clean • Size Poll • Email",
    defaultPreview: {
      productName: "Heavyweight Boxy Hoodie",
      countdownText: "Ends in 03d : 12h : 00m",
      statusBadge: "PREORDER CONCEPT",
      subtitleText: "Vote for your size to help us greenlight this production run.",
      imageUrl: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=400&q=80",
    },
    defaultMockVotes: {
      totalVotes: 142,
      moqGoal: 200,
      variants: [
        { id: "size-s", label: "S", group: "size", votes: 24 },
        { id: "size-m", label: "M", group: "size", votes: 58 },
        { id: "size-l", label: "L", group: "size", votes: 42 },
        { id: "size-xl", label: "XL", group: "size", votes: 18 },
      ],
    },
  },
  {
    id: "streetwear-drop-countdown",
    name: "Streetwear Drop Countdown",
    description:
      "Bold card with live countdown timer, target MOQ goal counter, and post-vote progress bar.",
    requiredPlan: "free",
    category: "Free Vote",
    features: [
      "Live drop countdown timer",
      "Target MOQ goal counter",
      "Anti-bias post-vote percentage reveal",
      "High-contrast streetwear card layout",
    ],
    previewComponentKey: "streetwear-drop-countdown",
    accentColor: "#16A34A",
    thumbnailTagline: "Countdown • MOQ Goal • Drop",
    defaultPreview: {
      productName: "Washed Cargo Jacket — Limited Run",
      countdownText: "Ends in 02d : 14h : 38m",
      statusBadge: "DROP 04 • VOTING LIVE",
      subtitleText: "Target MOQ: 400 units. Cast your vote to unlock live demand.",
      imageUrl: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=400&q=80",
    },
    defaultMockVotes: {
      totalVotes: 318,
      moqGoal: 400,
      variants: [
        { id: "size-s", label: "S", group: "size", votes: 54 },
        { id: "size-m", label: "M", group: "size", votes: 120 },
        { id: "size-l", label: "L", group: "size", votes: 96 },
        { id: "size-xl", label: "XL", group: "size", votes: 48 },
      ],
    },
  },
  {
    id: "variant-demand-grid",
    name: "Size & Color Variant Demand Grid",
    description:
      "Interactive variant matrix showing which sizes and colors are leading after voting.",
    requiredPlan: "growth",
    category: "Variant Poll",
    features: [
      "Size & color variant demand breakdown",
      "Anti-bias post-vote percentage reveal",
      "Leading variant highlight badge",
      "Email & SMS capture",
    ],
    previewComponentKey: "variant-demand-grid",
    accentColor: "#2563EB",
    thumbnailTagline: "Size × Color Matrix • Growth",
    defaultPreview: {
      productName: "Merino Knit Polo — Pick Size & Color",
      countdownText: "Ends in 04d : 08h : 15m",
      statusBadge: "VARIANT DEMAND POLL",
      subtitleText: "Select your preferred size and colorway to vote.",
      imageUrl: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=400&q=80",
    },
    defaultMockVotes: {
      totalVotes: 265,
      moqGoal: 300,
      variants: [
        { id: "size-s", label: "S", group: "size", votes: 45 },
        { id: "size-m", label: "M", group: "size", votes: 105 },
        { id: "size-l", label: "L", group: "size", votes: 80 },
        { id: "size-xl", label: "XL", group: "size", votes: 35 },
        { id: "color-black", label: "Black", group: "color", votes: 132 },
        { id: "color-olive", label: "Olive", group: "color", votes: 83 },
        { id: "color-sand", label: "Sand", group: "color", votes: 50 },
      ],
    },
  },
  {
    id: "waitlist-fallback-discount",
    name: "Waitlist + Fallback Discount Banner",
    description:
      'Captures free votes and clearly displays the "Goal Missed = Auto Discount Code" backup incentive.',
    requiredPlan: "growth",
    category: "Variant Poll",
    features: [
      "Goal Missed = Auto Discount Code incentive",
      "Automated Goal Met / Goal Missed notifications",
      "Anti-bias post-vote percentage reveal",
      "Variant demand tracking",
    ],
    previewComponentKey: "waitlist-fallback-discount",
    accentColor: "#2563EB",
    thumbnailTagline: "Fallback 15% Off • Waitlist",
    defaultPreview: {
      productName: "Technical Windbreaker — Vote to Produce",
      countdownText: "Ends in 05d : 00h : 00m",
      statusBadge: "Goal Missed = Auto 15% Off Discount Code sent to all voters!",
      subtitleText: "Zero risk: if we don't hit 250 votes, you automatically get 15% off your next order.",
      imageUrl: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=400&q=80",
    },
    defaultMockVotes: {
      totalVotes: 184,
      moqGoal: 250,
      variants: [
        { id: "size-s", label: "S", group: "size", votes: 32 },
        { id: "size-m", label: "M", group: "size", votes: 74 },
        { id: "size-l", label: "L", group: "size", votes: 54 },
        { id: "size-xl", label: "XL", group: "size", votes: 24 },
        { id: "color-black", label: "Black", group: "color", votes: 92 },
        { id: "color-olive", label: "Olive", group: "color", votes: 56 },
        { id: "color-sand", label: "Sand", group: "color", votes: 36 },
      ],
    },
  },
  {
    id: "split-screen-paid-deposit",
    name: "Split-Screen Paid Deposit Widget",
    description:
      "Dual-CTA layout offering Free Vote vs. $5–$10 Refundable Deposit reservation.",
    requiredPlan: "pro",
    category: "Paid Deposit",
    features: [
      "Free Vote vs. $5–$10 Refundable Deposit",
      "Priority manufacturing reservation badge",
      "Anti-bias post-vote percentage reveal",
      "Size & color variant demand breakdown",
    ],
    previewComponentKey: "split-screen-paid-deposit",
    accentColor: "#9333EA",
    thumbnailTagline: "$5–$10 Deposit • Dual CTA",
    defaultPreview: {
      productName: "Selvedge Denim Overshirt",
      countdownText: "Ends in 01d : 22h : 10m",
      statusBadge: "DUAL-CTA PREORDER RESERVATION",
      subtitleText: "Vote for free or place a 100% refundable deposit for priority.",
      imageUrl: "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=400&q=80",
    },
    defaultMockVotes: {
      totalVotes: 412,
      moqGoal: 500,
      variants: [
        { id: "size-s", label: "S", group: "size", votes: 68 },
        { id: "size-m", label: "M", group: "size", votes: 164 },
        { id: "size-l", label: "L", group: "size", votes: 124 },
        { id: "size-xl", label: "XL", group: "size", votes: 56 },
        { id: "color-black", label: "Black", group: "color", votes: 210 },
        { id: "color-olive", label: "Olive", group: "color", votes: 122 },
        { id: "color-sand", label: "Sand", group: "color", votes: 80 },
      ],
    },
  },
  {
    id: "vip-early-access-drop",
    name: "VIP Early Access Drop Card",
    description:
      "High-urgency layout with referral/share prompt unlocked right after viewing post-vote percentages.",
    requiredPlan: "pro",
    category: "Paid Deposit",
    features: [
      "Post-vote viral referral & share prompt",
      "Refundable $5/$10 VIP deposit option",
      "Live countdown timer & MOQ tracker",
      "White-label storefront UI",
    ],
    previewComponentKey: "vip-early-access-drop",
    accentColor: "#9333EA",
    thumbnailTagline: "VIP Referral • Deposit • Pro",
    defaultPreview: {
      productName: "Italian Suede Bomber — VIP Preorder",
      countdownText: "Closes in 18h : 42m",
      statusBadge: "VIP EARLY ACCESS",
      subtitleText:
        "Vote free or reserve your spot with a $5 refundable deposit. Share to unlock 15% off & early access.",
      imageUrl: "https://images.unsplash.com/photo-1544923246-77307dd654cb?auto=format&fit=crop&w=400&q=80",
    },
    defaultMockVotes: {
      totalVotes: 376,
      moqGoal: 450,
      variants: [
        { id: "size-s", label: "S", group: "size", votes: 60 },
        { id: "size-m", label: "M", group: "size", votes: 148 },
        { id: "size-l", label: "L", group: "size", votes: 112 },
        { id: "size-xl", label: "XL", group: "size", votes: 56 },
        { id: "color-black", label: "Black", group: "color", votes: 190 },
        { id: "color-olive", label: "Olive", group: "color", votes: 110 },
        { id: "color-sand", label: "Sand", group: "color", votes: 76 },
      ],
    },
  },
];

export function getTemplateById(id: string | undefined): TemplateConfig | undefined {
  if (!id) return undefined;
  return TEMPLATES_REGISTRY.find((t) => t.id === id);
}
