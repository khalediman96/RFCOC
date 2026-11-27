"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function BaWizardStepper({
  steps,
  current,
}: {
  steps: { label: string }[];
  current: number;
}) {
  return (
    <nav className="figma-wizard-stepper" aria-label="Progress">
      <div className="figma-wizard-stepper__card">
        <ol className="figma-wizard-stepper__track">
          {steps.map((step, index) => {
            const n = index + 1;
            const active = n === current;
            const done = n < current;
            return (
              <li
                key={step.label}
                className={cn(
                  "figma-wizard-stepper__step",
                  active && "is-active",
                  done && "is-done"
                )}
              >
                <span className="figma-wizard-stepper__step-inner">
                  <span className="figma-wizard-stepper__node" aria-hidden>
                    {done ? (
                      <Check className="figma-wizard-stepper__check" strokeWidth={2.5} />
                    ) : (
                      n
                    )}
                  </span>
                  <span className="figma-wizard-stepper__label">{step.label}</span>
                </span>
                {index < steps.length - 1 ? (
                  <span
                    className={cn(
                      "figma-wizard-stepper__connector",
                      done && "is-done"
                    )}
                    aria-hidden
                  />
                ) : null}
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}