import React from "react";
import type { PreviewComponentKey } from "~/config/templates.config";
import type { TemplatePreviewProps } from "./types";
import { MinimalistVoteTemplate } from "./MinimalistVoteTemplate";
import { StreetwearDropTemplate } from "./StreetwearDropTemplate";
import { VariantDemandGridTemplate } from "./VariantDemandGridTemplate";
import { WaitlistFallbackTemplate } from "./WaitlistFallbackTemplate";
import { SplitScreenDepositTemplate } from "./SplitScreenDepositTemplate";
import { VipEarlyAccessTemplate } from "./VipEarlyAccessTemplate";

const TEMPLATE_COMPONENT_MAP: Record<
  PreviewComponentKey,
  React.ComponentType<TemplatePreviewProps>
> = {
  "minimalist-free-vote": MinimalistVoteTemplate,
  "streetwear-drop-countdown": StreetwearDropTemplate,
  "variant-demand-grid": VariantDemandGridTemplate,
  "waitlist-fallback-discount": WaitlistFallbackTemplate,
  "split-screen-paid-deposit": SplitScreenDepositTemplate,
  "vip-early-access-drop": VipEarlyAccessTemplate,
};

interface TemplatePreviewRendererProps extends TemplatePreviewProps {
  componentKey: PreviewComponentKey;
}

export function TemplatePreviewRenderer({
  componentKey,
  ...props
}: TemplatePreviewRendererProps) {
  const Component = TEMPLATE_COMPONENT_MAP[componentKey];
  return <Component {...props} />;
}
