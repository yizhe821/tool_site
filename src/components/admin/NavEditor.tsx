import { Save, Trash2 } from "lucide-react";

import type { NavLink } from "../../lib/types";

interface NavEditorProps {
  link: NavLink;
  onChange: (link: NavLink) => void;
  onSave: () => void;
  onDelete: () => void;
}

// Keep one navigation row responsible only for editing an existing link record.
export default function NavEditor({ link, onChange, onSave, onDelete }: NavEditorProps) {
  return (
    <div className="fluent-card grid gap-3 p-3 lg:grid-cols-[1fr_1.4fr_120px_110px_40px_40px]">
      <input
        value={link.title}
        onChange={(event) => onChange({ ...link, title: event.target.value })}
        className="fluent-input min-w-0"
        aria-label="导航标题"
      />
      <input
        value={link.url}
        onChange={(event) => onChange({ ...link, url: event.target.value })}
        className="fluent-input min-w-0"
        aria-label="导航 URL"
      />
      <input
        value={link.category}
        onChange={(event) => onChange({ ...link, category: event.target.value })}
        className="fluent-input"
        aria-label="导航分类"
      />
      <select
        value={link.status}
        onChange={(event) => onChange({ ...link, status: event.target.value as NavLink["status"] })}
        className="fluent-select"
        aria-label="导航状态"
      >
        <option value="published">发布</option>
        <option value="hidden">隐藏</option>
      </select>
      <button type="button" title="保存" onClick={onSave} className="fluent-icon-button bg-[var(--color-brand-60)] text-white">
        <Save className="h-4 w-4" />
      </button>
      <button type="button" title="删除" onClick={onDelete} className="fluent-icon-button fluent-danger">
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}
