import { Save } from "lucide-react";

import type { TutorialSummary } from "../../lib/types";

interface TutorialEditorProps {
  tutorial: TutorialSummary;
  onChange: (tutorial: TutorialSummary) => void;
  onSave: () => void;
}

// Edit D1-backed tutorial metadata while keeping Markdown source content read-only.
export default function TutorialEditor({ tutorial, onChange, onSave }: TutorialEditorProps) {
  return (
    <div className="fluent-card grid gap-3 p-3 lg:grid-cols-[1.2fr_120px_120px_1fr_40px]">
      <input value={tutorial.title} readOnly className="fluent-input min-w-0" />
      <select
        value={tutorial.status}
        onChange={(event) => onChange({ ...tutorial, status: event.target.value as TutorialSummary["status"] })}
        className="fluent-select"
      >
        <option value="published">发布</option>
        <option value="draft">草稿</option>
      </select>
      <input
        type="number"
        value={tutorial.sortOrder}
        onChange={(event) => onChange({ ...tutorial, sortOrder: Number(event.target.value) })}
        className="fluent-input"
        aria-label="排序"
      />
      <input
        value={tutorial.category}
        onChange={(event) => onChange({ ...tutorial, category: event.target.value })}
        className="fluent-input min-w-0"
        aria-label="分类"
      />
      <button type="button" title="保存" onClick={onSave} className="fluent-icon-button bg-[var(--color-brand-60)] text-white">
        <Save className="h-4 w-4" />
      </button>
      <input
        value={tutorial.tags.join(", ")}
        onChange={(event) =>
          onChange({
            ...tutorial,
            tags: event.target.value
              .split(",")
              .map((item) => item.trim())
              .filter(Boolean)
          })
        }
        placeholder="标签，逗号分隔"
        className="fluent-input min-w-0 lg:col-span-2"
      />
      <input
        value={tutorial.description}
        onChange={(event) => onChange({ ...tutorial, description: event.target.value })}
        placeholder="摘要覆盖"
        className="fluent-input min-w-0 lg:col-span-3"
      />
    </div>
  );
}
