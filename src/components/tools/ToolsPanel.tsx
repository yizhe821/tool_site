import { useState } from "react";

import JsonTool from "./JsonTool";
import TimestampTool from "./TimestampTool";
import UrlTool from "./UrlTool";

type ToolKey = "json" | "time" | "url";

const tabs: Array<{ key: ToolKey; label: string }> = [
  { key: "json", label: "JSON" },
  { key: "time", label: "时间戳" },
  { key: "url", label: "URL" }
];

// Coordinate the tool tabs while keeping each individual utility in its own focused component.
export default function ToolsPanel() {
  const [active, setActive] = useState<ToolKey>("json");

  return (
    <div className="fluent-panel">
      <div className="fluent-pivot" role="tablist" aria-label="工具分类">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={active === tab.key}
            onClick={() => setActive(tab.key)}
            className="fluent-pivot-button"
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="p-4">
        {active === "json" && <JsonTool />}
        {active === "time" && <TimestampTool />}
        {active === "url" && <UrlTool />}
      </div>
    </div>
  );
}
