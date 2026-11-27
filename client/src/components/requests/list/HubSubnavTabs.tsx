"use client";

import { cn } from "@/lib/utils";

export type HubSubnavTab<T extends string> = {
  key: T;
  label: string;
};

export function HubSubnavTabs<T extends string>({
  items,
  value,
  onChange,
  ariaLabel,
}: {
  items: HubSubnavTab<T>[];
  value: T;
  onChange: (v: T) => void;
  ariaLabel: string;
}) {
  return (
    <nav className="figma-hub__subnav-tabs" aria-label={ariaLabel}>
      <div className="figma-hub__subnav-tabs-inner">
          {items.map((item) => (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={value === item.key}
              className={cn(
                "figma-hub__second-menu-item",
                value === item.key && "is-active"
              )}
              onClick={() => onChange(item.key)}
            >
              <span className="figma-hub__second-menu-item__label">{item.label}</span>
            </button>
          ))}
      </div>
    </nav>
  );
}