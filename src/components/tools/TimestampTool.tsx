import { TimerReset } from "lucide-react";
import { useMemo, useState } from "react";

import IconButton from "./IconButton";

// Keep timestamp conversion isolated so future date tools can evolve without touching the tab shell.
export default function TimestampTool() {
  const [value, setValue] = useState(String(Math.floor(Date.now() / 1000)));
  const [unit, setUnit] = useState<"seconds" | "milliseconds">("seconds");

  // Derive display output from the raw input so invalid values never mutate user input.
  const result = useMemo(() => {
    const number = Number(value);
    if (!Number.isFinite(number)) {
      return null;
    }

    const date = new Date(unit === "seconds" ? number * 1000 : number);
    if (Number.isNaN(date.getTime())) {
      return null;
    }

    return {
      iso: date.toISOString(),
      local: date.toLocaleString()
    };
  }, [unit, value]);

  // Match the generated timestamp to the currently selected unit to avoid hidden conversion surprises.
  function useCurrentTime() {
    setValue(unit === "seconds" ? String(Math.floor(Date.now() / 1000)) : String(Date.now()));
  }

  return (
    <div className="fluent-stack">
      <div className="fluent-command-bar">
        <div className="flex items-center gap-2 text-sm font-semibold text-[var(--color-neutral-96)]">
          <TimerReset className="h-4 w-4 text-[var(--color-brand-70)]" />
          时间戳转换
        </div>
        <IconButton title="当前时间" onClick={useCurrentTime}>
          <TimerReset className="h-4 w-4" />
        </IconButton>
      </div>
      <div className="grid gap-3 sm:grid-cols-[1fr_180px]">
        <input value={value} onChange={(event) => setValue(event.target.value)} className="fluent-input" />
        <select
          value={unit}
          onChange={(event) => setUnit(event.target.value as "seconds" | "milliseconds")}
          className="fluent-select"
        >
          <option value="seconds">秒</option>
          <option value="milliseconds">毫秒</option>
        </select>
      </div>
      <div className="fluent-grid-2">
        <output className="fluent-card p-4 text-sm">
          <span className="fluent-meta">UTC</span>
          <span className="mt-2 block break-all font-mono text-[var(--color-neutral-96)]">
            {result?.iso ?? "无效时间"}
          </span>
        </output>
        <output className="fluent-card p-4 text-sm">
          <span className="fluent-meta">本地</span>
          <span className="mt-2 block break-all font-mono text-[var(--color-neutral-96)]">
            {result?.local ?? "无效时间"}
          </span>
        </output>
      </div>
    </div>
  );
}
