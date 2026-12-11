import type { ReactNode } from "react";

export interface SegmentedTab<T extends string> {
  id: T;
  label: string;
  badge?: number;
}

export interface KpiStat {
  label: string;
  value: string | number;
  tone?: "default" | "emerald" | "amber" | "rose";
}

interface ModuleShellProps<T extends string> {
  title: string;
  subtitle: string;
  rightAction?: ReactNode;
  tabs: SegmentedTab<T>[];
  activeTab: T;
  onTabChange: (tab: T) => void;
  kpis: KpiStat[];
  children: ReactNode;
}

export function ModuleShell<T extends string>({
  title,
  subtitle,
  rightAction,
  tabs,
  activeTab,
  onTabChange,
  kpis,
  children,
}: ModuleShellProps<T>) {
  const toneClass = (tone?: KpiStat["tone"]) => {
    switch (tone) {
      case "emerald":
        return "text-emerald-600 dark:text-emerald-400";
      case "amber":
        return "text-amber-600 dark:text-amber-400";
      case "rose":
        return "text-rose-600 dark:text-rose-400";
      default:
        return "text-slate-900 dark:text-white";
    }
  };

  return (
    <div className="space-y-3.5">
      {/* Unified Section Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight truncate">
            {title}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
            {subtitle}
          </p>
        </div>
        {rightAction && <div className="shrink-0">{rightAction}</div>}
      </div>

      {/* Unified 4-Tab Segmented Control */}
      <div
        className="grid gap-1 p-1 rounded-2xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800"
        style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}
        role="tablist"
      >
        {tabs.map((tab) => {
          const active = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onTabChange(tab.id)}
              className={`min-h-[44px] px-2 rounded-xl text-xs sm:text-[13px] font-semibold transition-all flex items-center justify-center gap-1 whitespace-nowrap ${
                active
                  ? "bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-300 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              <span className="truncate">{tab.label}</span>
              {typeof tab.badge === "number" && tab.badge > 0 && (
                <span className="font-mono text-[11px] font-bold text-rose-600 dark:text-rose-400 tabular-nums">
                  · {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Unified Compact KPI Strip (Zero-pill hairline grid) */}
      <div
        className="grid divide-x divide-slate-200 dark:divide-slate-800 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden"
        style={{ gridTemplateColumns: `repeat(${kpis.length}, minmax(0, 1fr))` }}
      >
        {kpis.map((kpi) => (
          <div key={kpi.label} className="py-2.5 px-1.5 text-center">
            <div className={`font-mono text-base sm:text-lg font-bold tabular-nums leading-tight ${toneClass(kpi.tone)}`}>
              {kpi.value}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
              {kpi.label}
            </div>
          </div>
        ))}
      </div>

      {/* Module Workspace Content */}
      <div className="space-y-3">{children}</div>
    </div>
  );
}
