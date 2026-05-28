import { Clipboard, Link2 } from "lucide-react";
import { useState } from "react";

import IconButton from "./IconButton";

// Handle URL encode/decode as a self-contained utility with explicit error display.
export default function UrlTool() {
  const [input, setInput] = useState("https://example.com/search?q=教程 工具站");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  // Use browser-native URL component helpers so behavior matches what users expect in web apps.
  function run(mode: "encode" | "decode") {
    try {
      setOutput(mode === "encode" ? encodeURIComponent(input) : decodeURIComponent(input));
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "URL 转换失败");
    }
  }

  // Clipboard writes are intentionally best-effort because permission prompts vary by browser.
  function copyOutput() {
    void navigator.clipboard?.writeText(output);
  }

  return (
    <div className="fluent-stack">
      <div className="fluent-command-bar">
        <div className="flex items-center gap-2 text-sm font-semibold text-[var(--color-neutral-96)]">
          <Link2 className="h-4 w-4 text-[var(--color-brand-70)]" />
          URL 编解码
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => run("encode")} className="fluent-button fluent-button-primary">
            编码
          </button>
          <button type="button" onClick={() => run("decode")} className="fluent-button fluent-button-secondary">
            解码
          </button>
          <IconButton title="复制结果" onClick={copyOutput}>
            <Clipboard className="h-4 w-4" />
          </IconButton>
        </div>
      </div>
      <textarea
        value={input}
        onChange={(event) => setInput(event.target.value)}
        className="fluent-textarea min-h-36 font-mono"
        spellCheck={false}
      />
      <output className="fluent-code-surface block min-h-24 p-3">{output}</output>
      {error && <p className="fluent-message fluent-message-warning">{error}</p>}
    </div>
  );
}
