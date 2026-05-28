import { Clipboard, Eraser, FileJson2, Link2, Minimize2, TimerReset } from "lucide-react";
import { useMemo, useState } from "react";

type ToolKey = "json" | "time" | "url";

const tabs: Array<{ key: ToolKey; label: string }> = [
  { key: "json", label: "JSON" },
  { key: "time", label: "时间戳" },
  { key: "url", label: "URL" }
];

function IconButton({
  children,
  title,
  onClick,
  type = "button"
}: {
  children: React.ReactNode;
  title: string;
  onClick?: () => void;
  type?: "button" | "submit";
}) {
  return (
    <button
      type={type}
      title={title}
      aria-label={title}
      onClick={onClick}
      className="grid h-9 w-9 place-items-center rounded-md border border-[#d8e2e8] bg-white text-[#41515c] hover:border-[#047c89] hover:text-[#047c89]"
    >
      {children}
    </button>
  );
}

export default function ToolsPanel() {
  const [active, setActive] = useState<ToolKey>("json");

  return (
    <div className="rounded-lg border border-[#d8e2e8] bg-white">
      <div className="flex flex-wrap gap-2 border-b border-[#d8e2e8] p-3">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActive(tab.key)}
            className={`rounded-md px-4 py-2 text-sm font-medium ${
              active === tab.key
                ? "bg-[#047c89] text-white"
                : "bg-[#edf3f5] text-[#41515c] hover:bg-[#dff4f4]"
            }`}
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

function JsonTool() {
  const [input, setInput] = useState('{"name":"Tool Site","ready":true}');
  const [error, setError] = useState("");

  function transform(mode: "pretty" | "minify") {
    try {
      const parsed = JSON.parse(input);
      setInput(mode === "pretty" ? JSON.stringify(parsed, null, 2) : JSON.stringify(parsed));
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "JSON 解析失败");
    }
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#172026]">
          <FileJson2 className="h-4 w-4 text-[#047c89]" />
          JSON 格式化
        </div>
        <div className="flex gap-2">
          <IconButton title="格式化" onClick={() => transform("pretty")}>
            <FileJson2 className="h-4 w-4" />
          </IconButton>
          <IconButton title="压缩" onClick={() => transform("minify")}>
            <Minimize2 className="h-4 w-4" />
          </IconButton>
          <IconButton title="复制" onClick={() => navigator.clipboard?.writeText(input)}>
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
        className="min-h-80 w-full resize-y rounded-md border border-[#d8e2e8] bg-[#fbfcfd] p-3 font-mono text-sm leading-6 text-[#172026] outline-none focus:border-[#047c89]"
      />
      {error && <p className="rounded-md bg-[#fff4d8] px-3 py-2 text-sm text-[#8a5b12]">{error}</p>}
    </div>
  );
}

function TimestampTool() {
  const [value, setValue] = useState(String(Math.floor(Date.now() / 1000)));
  const [unit, setUnit] = useState<"seconds" | "milliseconds">("seconds");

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

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#172026]">
          <TimerReset className="h-4 w-4 text-[#047c89]" />
          时间戳转换
        </div>
        <IconButton
          title="当前时间"
          onClick={() => setValue(unit === "seconds" ? String(Math.floor(Date.now() / 1000)) : String(Date.now()))}
        >
          <TimerReset className="h-4 w-4" />
        </IconButton>
      </div>
      <div className="grid gap-3 sm:grid-cols-[1fr_180px]">
        <input
          value={value}
          onChange={(event) => setValue(event.target.value)}
          className="h-11 rounded-md border border-[#d8e2e8] bg-white px-3 text-sm outline-none focus:border-[#047c89]"
        />
        <select
          value={unit}
          onChange={(event) => setUnit(event.target.value as "seconds" | "milliseconds")}
          className="h-11 rounded-md border border-[#d8e2e8] bg-white px-3 text-sm outline-none focus:border-[#047c89]"
        >
          <option value="seconds">秒</option>
          <option value="milliseconds">毫秒</option>
        </select>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <output className="rounded-md border border-[#d8e2e8] bg-[#fbfcfd] p-3 text-sm">
          <span className="block text-xs text-[#60707c]">UTC</span>
          <span className="mt-1 block break-all font-mono text-[#172026]">{result?.iso ?? "无效时间"}</span>
        </output>
        <output className="rounded-md border border-[#d8e2e8] bg-[#fbfcfd] p-3 text-sm">
          <span className="block text-xs text-[#60707c]">本地</span>
          <span className="mt-1 block break-all font-mono text-[#172026]">{result?.local ?? "无效时间"}</span>
        </output>
      </div>
    </div>
  );
}

function UrlTool() {
  const [input, setInput] = useState("https://example.com/search?q=教程 工具站");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  function run(mode: "encode" | "decode") {
    try {
      setOutput(mode === "encode" ? encodeURIComponent(input) : decodeURIComponent(input));
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "URL 转换失败");
    }
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#172026]">
          <Link2 className="h-4 w-4 text-[#047c89]" />
          URL 编解码
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => run("encode")}
            className="rounded-md bg-[#047c89] px-4 py-2 text-sm font-medium text-white"
          >
            编码
          </button>
          <button
            type="button"
            onClick={() => run("decode")}
            className="rounded-md border border-[#d8e2e8] bg-white px-4 py-2 text-sm font-medium text-[#41515c]"
          >
            解码
          </button>
          <IconButton title="复制结果" onClick={() => navigator.clipboard?.writeText(output)}>
            <Clipboard className="h-4 w-4" />
          </IconButton>
        </div>
      </div>
      <textarea
        value={input}
        onChange={(event) => setInput(event.target.value)}
        className="min-h-36 w-full resize-y rounded-md border border-[#d8e2e8] bg-[#fbfcfd] p-3 font-mono text-sm leading-6 outline-none focus:border-[#047c89]"
      />
      <output className="min-h-24 rounded-md border border-[#d8e2e8] bg-[#13212b] p-3 font-mono text-sm leading-6 text-white">
        {output}
      </output>
      {error && <p className="rounded-md bg-[#fff4d8] px-3 py-2 text-sm text-[#8a5b12]">{error}</p>}
    </div>
  );
}
