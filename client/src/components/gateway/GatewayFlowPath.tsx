"use client";

import Stepper, { Step } from "@/components/react-bits/Stepper";
import SpotlightCard from "@/components/react-bits/SpotlightCard";
import { useTranslations } from "next-intl";
import { ChevronRight } from "lucide-react";

const STEP_KEYS = ["cm", "baHead", "openCoc", "applications", "outcome"] as const;

export function GatewayFlowPath() {
  const t = useTranslations("gateway.flow");

  return (
    <section className="gateway-flow" aria-labelledby="gateway-flow-title">
      <div className="gateway-flow__intro">
        <h2 id="gateway-flow-title" className="gateway-flow__title">
          {t("title")}
        </h2>
        <p className="gateway-flow__subtitle">{t("subtitle")}</p>
      </div>

      <div className="gateway-flow__rail" aria-hidden>
        {STEP_KEYS.map((key, index) => (
          <div key={key} className="gateway-flow__rail-item">
            <SpotlightCard
              theme="light"
              spotlightColor="#bf8521"
              intensity={0.2}
              spotlightSize={160}
              softness={0.8}
              borderGlow={0.4}
              grain={0.05}
              className="gateway-flow__node"
              style={{ padding: "0.85rem 1rem", borderRadius: 14 }}
            >
              <span className="gateway-flow__node-index">{index + 1}</span>
              <span className="gateway-flow__node-title">{t(`steps.${key}.title`)}</span>
            </SpotlightCard>
            {index < STEP_KEYS.length - 1 ? (
              <span className="gateway-flow__connector">
                <span className="gateway-flow__connector-line" />
                <ChevronRight className="gateway-flow__connector-icon" strokeWidth={2} />
              </span>
            ) : null}
          </div>
        ))}
      </div>

      <Stepper
        theme="light"
        accentColor="#bf8521"
        frame
        radius={18}
        width="100%"
        indicator="bars"
        orientation="horizontal"
        showFooter
        initialStep={1}
        linear={false}
        backButtonText={t("back")}
        nextButtonText={t("next")}
        completeButtonText={t("done")}
        className="gateway-flow__stepper"
        completedContent={<p className="gateway-flow__complete">{t("complete")}</p>}
      >
        {STEP_KEYS.map((key) => (
          <Step key={key} title={t(`steps.${key}.title`)} description={t(`steps.${key}.short`)}>
            <p className="gateway-flow__step-body">{t(`steps.${key}.body`)}</p>
          </Step>
        ))}
      </Stepper>
    </section>
  );
}
