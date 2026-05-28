import { Clipboard, Eraser, FileJson2, Minimize2 } from "lucide-react";
import { useState } from "react";

import IconButton from "./IconButton";

// Provide a focused JSON formatter/minifier without leaking parsing state to the parent tab shell.
export default function JsonTool() {
  const [input, setInput] = useState('{"name":"Tool Site","ready":true}');
  const [error, setError] = useState("");

  // Parse once and then serialize in the selected mode so invalid JSON always reports the native parser message.
  function transform(mode: "pretty" | "minify") {
    try {
      const parsed = JSON.parse(input);
      setInput(mode === "pretty" ? JSON.stringify(parsed, null, 2) : JSON.stringify(parsed));
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "JSON 解析失败");
    }
  }

  // Clipboard writes are intentionally best-effort because browsers may deny clipboard access outside user gestures.
  function copyInput() {
    void navigator.clipboard?.writeText(input);
  }

  return (
    <div className="fluent-stack">
      <div className="fluent-command-bar">
        <div className="flex items-center gap-2 text-sm font-semibold text-[var(--color-neutral-96)]">
          <FileJson2 className="h-4 w-4 text-[var(--color-brand-70)]" />
          JSON 格式化
        </div>
        <div className="flex flex-wrap gap-2">
          <IconButton title="格式化" onClick={() => transform("pretty")}>
            <FileJson2 className="h-4 w-4" />
          </IconButton>
          <IconButton title="压缩" onClick={() => transform("minify")}>
            <Minimize2 className="h-4 w-4" />
          </IconButton>
          <IconButton title="复制" onClick={copyInput}>
            <Clipboard className="h-4 w-4" />
          </IconButton>
          <IconButton title="清空" onClick={() => setInput("")}>
            <Eraser className="h-4 w-4" />
          </IconButton>
        </div>
      </div>
      <textarea
        value={input}
        onChange={(event) => setInput(event.target.value)}
        className="fluent-textarea fluent-code-surface min-h-80"
        spellCheck={false}
      />
      {error && <p className="fluent-message fluent-message-warning">{error}</p>}
    </div>
  );
}
