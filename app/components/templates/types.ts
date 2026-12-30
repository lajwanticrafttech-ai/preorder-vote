import type { MockVoteStats } from "~/config/templates.config";

export interface TemplatePreviewProps {
  hasVoted: boolean;
  stats: MockVoteStats;
  selectedSize: string;
  selectedColor: string;
  email: string;
  depositAmount: 0 | 5 | 10;
  productImage?: string;
  productImages?: string[];
  customSizes?: string[];
  customColors?: { label: string; hex: string }[];
  productName?: string;
  countdownText?: string;
  statusBadge?: string;
  subtitleText?: string;
  onSelectSize: (size: string) => void;
  onSelectColor: (color: string) => void;
  onChangeEmail: (email: string) => void;
  onChangeDeposit: (amount: 0 | 5 | 10) => void;
  onSubmitVote: () => void;
}
