import { ClipboardCheck, LogOut, Plus, Save, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

import type { NavLink, TutorialSummary } from "../lib/types";

type LoginState = "checking" | "anonymous" | "ready";

interface ApiTutorials {
  ok: boolean;
  tutorials: TutorialSummary[];
}

interface ApiNav {
  ok: boolean;
  links: NavLink[];
}

function emptyNavForm() {
  return {
    title: "",
    url: "",
    category: "常用",
    description: "",
    icon: "",
    status: "published",
    sortOrder: 1000
  };
}

export default function AdminApp() {
  const [state, setState] = useState<LoginState>("checking");
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [tutorials, setTutorials] = useState<TutorialSummary[]>([]);
  const [navLinks, setNavLinks] = useState<NavLink[]>([]);
  const [navForm, setNavForm] = useState(emptyNavForm);

  async function fetchJson<T>(url: string, init?: RequestInit) {
    const response = await fetch(url, {
      credentials: "include",
      headers: {
        "content-type": "application/json",
        ...init?.headers
      },
      ...init
    });
    const data = (await response.json()) as T & { error?: string };
    if (!response.ok) {
      throw new Error(data.error || "请求失败");
    }
    return data;
  }

  async function loadData() {
    const [tutorialData, navData] = await Promise.all([
      fetchJson<ApiTutorials>("/api/admin/tutorials"),
      fetchJson<ApiNav>("/api/admin/nav-links")
    ]);
    setTutorials(tutorialData.tutorials);
    setNavLinks(navData.links);
  }

  useEffect(() => {
    fetch("/api/admin/me", { credentials: "include" })
      .then((response) => {
        if (!response.ok) {
          setState("anonymous");
          return;
        }
        setState("ready");
        void loadData();
      })
      .catch(() => setState("anonymous"));
  }, []);

  async function login(event: { preventDefault(): void }) {
    event.preventDefault();
    setMessage("");

    try {
      await fetchJson("/api/admin/login", {
        method: "POST",
        body: JSON.stringify({ username, password })
      });
      setState("ready");
      setPassword("");
      await loadData();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "登录失败");
    }
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST", credentials: "include" });
    setState("anonymous");
    setTutorials([]);
    setNavLinks([]);
  }

  async function saveTutorial(tutorial: TutorialSummary) {
    const payload = {
      category: tutorial.category,
      tags: tutorial.tags,
      status: tutorial.status,
      sortOrder: tutorial.sortOrder,
      summaryOverride: tutorial.description
    };

    await fetchJson(`/api/admin/tutorials/${tutorial.slug}/metadata`, {
      method: "PUT",
      body: JSON.stringify(payload)
    });
    setMessage(`已保存：${tutorial.title}`);
    await loadData();
  }

  async function createNavLink(event: { preventDefault(): void }) {
    event.preventDefault();
    await fetchJson("/api/admin/nav-links", {
      method: "POST",
      body: JSON.stringify(navForm)
    });
    setNavForm(emptyNavForm());
    setMessage("导航已新增");
    await loadData();
  }

  async function saveNavLink(link: NavLink) {
    await fetchJson(`/api/admin/nav-links/${link.id}`, {
      method: "PUT",
      body: JSON.stringify(link)
    });
    setMessage(`已保存：${link.title}`);
    await loadData();
  }

  async function deleteLink(id: string) {
    await fetchJson(`/api/admin/nav-links/${id}`, { method: "DELETE" });
    setMessage("导航已删除");
    await loadData();
  }

  if (state === "checking") {
    return <div className="rounded-lg border border-[#d8e2e8] bg-white p-5 text-sm text-[#60707c]">正在检查登录状态...</div>;
  }

  if (state === "anonymous") {
    return (
      <form onSubmit={login} className="max-w-md rounded-lg border border-[#d8e2e8] bg-white p-5">
        <div className="mb-4 flex items-center gap-2 text-base font-semibold text-[#172026]">
          <ClipboardCheck className="h-5 w-5 text-[#047c89]" />
          管理员登录
        </div>
        <label className="mb-3 block text-sm">
          <span className="mb-1 block text-[#41515c]">用户名</span>
          <input
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            className="h-11 w-full rounded-md border border-[#d8e2e8] px-3 outline-none focus:border-[#047c89]"
          />
        </label>
        <label className="mb-4 block text-sm">
          <span className="mb-1 block text-[#41515c]">密码</span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="h-11 w-full rounded-md border border-[#d8e2e8] px-3 outline-none focus:border-[#047c89]"
          />
        </label>
        <button type="submit" className="h-11 rounded-md bg-[#047c89] px-5 text-sm font-medium text-white">
          登录
        </button>
        {message && <p className="mt-3 rounded-md bg-[#fff4d8] px-3 py-2 text-sm text-[#8a5b12]">{message}</p>}
      </form>
    );
  }

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[#60707c]">{message || "后台已连接"}</p>
        <button
          type="button"
          onClick={logout}
          className="inline-flex h-10 items-center gap-2 rounded-md border border-[#d8e2e8] bg-white px-4 text-sm text-[#41515c]"
        >
          <LogOut className="h-4 w-4" />
          退出
        </button>
      </div>

      <section className="rounded-lg border border-[#d8e2e8] bg-white">
        <div className="border-b border-[#d8e2e8] px-4 py-3">
          <h2 className="text-base font-semibold text-[#172026]">教程元数据</h2>
        </div>
        <div className="grid gap-3 p-4">
          {tutorials.map((tutorial) => (
            <TutorialEditor
              key={tutorial.slug}
              tutorial={tutorial}
              onChange={(updated) =>
                setTutorials((items) => items.map((item) => (item.slug === updated.slug ? updated : item)))
              }
              onSave={() => saveTutorial(tutorial)}
            />
          ))}
        </div>
      </section>

      <section className="rounded-lg border border-[#d8e2e8] bg-white">
        <div className="border-b border-[#d8e2e8] px-4 py-3">
          <h2 className="text-base font-semibold text-[#172026]">直达导航</h2>
        </div>
        <form onSubmit={createNavLink} className="grid gap-3 border-b border-[#d8e2e8] p-4 lg:grid-cols-[1fr_1fr_140px_100px_44px]">
          <input
            value={navForm.title}
            onChange={(event) => setNavForm((form) => ({ ...form, title: event.target.value }))}
            placeholder="标题"
            className="h-10 rounded-md border border-[#d8e2e8] px-3 text-sm"
          />
          <input
            value={navForm.url}
            onChange={(event) => setNavForm((form) => ({ ...form, url: event.target.value }))}
            placeholder="URL"
            className="h-10 rounded-md border border-[#d8e2e8] px-3 text-sm"
          />
          <input
            value={navForm.category}
            onChange={(event) => setNavForm((form) => ({ ...form, category: event.target.value }))}
            placeholder="分类"
            className="h-10 rounded-md border border-[#d8e2e8] px-3 text-sm"
          />
          <select
            value={navForm.status}
            onChange={(event) => setNavForm((form) => ({ ...form, status: event.target.value }))}
            className="h-10 rounded-md border border-[#d8e2e8] px-3 text-sm"
          >
            <option value="published">发布</option>
            <option value="hidden">隐藏</option>
          </select>
          <button type="submit" title="新增" className="grid h-10 w-10 place-items-center rounded-md bg-[#047c89] text-white">
            <Plus className="h-4 w-4" />
          </button>
        </form>
        <div className="grid gap-3 p-4">
          {navLinks.map((link) => (
            <NavEditor
              key={link.id}
              link={link}
              onChange={(updated) => setNavLinks((items) => items.map((item) => (item.id === updated.id ? updated : item)))}
              onSave={() => saveNavLink(link)}
              onDelete={() => deleteLink(link.id)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

function TutorialEditor({
  tutorial,
  onChange,
  onSave
}: {
  tutorial: TutorialSummary;
  onChange: (tutorial: TutorialSummary) => void;
  onSave: () => void;
}) {
  return (
    <div className="grid gap-3 rounded-md border border-[#d8e2e8] bg-[#fbfcfd] p-3 lg:grid-cols-[1.2fr_120px_120px_1fr_44px]">
      <input
        value={tutorial.title}
        readOnly
        className="h-10 min-w-0 rounded-md border border-[#d8e2e8] bg-white px-3 text-sm text-[#60707c]"
      />
      <select
        value={tutorial.status}
        onChange={(event) => onChange({ ...tutorial, status: event.target.value as TutorialSummary["status"] })}
        className="h-10 rounded-md border border-[#d8e2e8] bg-white px-3 text-sm"
      >
        <option value="published">发布</option>
        <option value="draft">草稿</option>
      </select>
      <input
        type="number"
        value={tutorial.sortOrder}
        onChange={(event) => onChange({ ...tutorial, sortOrder: Number(event.target.value) })}
        className="h-10 rounded-md border border-[#d8e2e8] bg-white px-3 text-sm"
      />
      <input
        value={tutorial.category}
        onChange={(event) => onChange({ ...tutorial, category: event.target.value })}
        className="h-10 min-w-0 rounded-md border border-[#d8e2e8] bg-white px-3 text-sm"
      />
      <button type="button" title="保存" onClick={onSave} className="grid h-10 w-10 place-items-center rounded-md bg-[#047c89] text-white">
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
        className="h-10 min-w-0 rounded-md border border-[#d8e2e8] bg-white px-3 text-sm lg:col-span-2"
      />
      <input
        value={tutorial.description}
        onChange={(event) => onChange({ ...tutorial, description: event.target.value })}
        placeholder="摘要覆盖"
        className="h-10 min-w-0 rounded-md border border-[#d8e2e8] bg-white px-3 text-sm lg:col-span-3"
      />
    </div>
  );
}

function NavEditor({
  link,
  onChange,
  onSave,
  onDelete
}: {
  link: NavLink;
  onChange: (link: NavLink) => void;
  onSave: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="grid gap-3 rounded-md border border-[#d8e2e8] bg-[#fbfcfd] p-3 lg:grid-cols-[1fr_1.4fr_120px_110px_44px_44px]">
      <input
        value={link.title}
        onChange={(event) => onChange({ ...link, title: event.target.value })}
        className="h-10 min-w-0 rounded-md border border-[#d8e2e8] bg-white px-3 text-sm"
      />
      <input
        value={link.url}
        onChange={(event) => onChange({ ...link, url: event.target.value })}
        className="h-10 min-w-0 rounded-md border border-[#d8e2e8] bg-white px-3 text-sm"
      />
      <input
        value={link.category}
        onChange={(event) => onChange({ ...link, category: event.target.value })}
        className="h-10 rounded-md border border-[#d8e2e8] bg-white px-3 text-sm"
      />
      <select
        value={link.status}
        onChange={(event) => onChange({ ...link, status: event.target.value as NavLink["status"] })}
        className="h-10 rounded-md border border-[#d8e2e8] bg-white px-3 text-sm"
      >
        <option value="published">发布</option>
        <option value="hidden">隐藏</option>
      </select>
      <button type="button" title="保存" onClick={onSave} className="grid h-10 w-10 place-items-center rounded-md bg-[#047c89] text-white">
        <Save className="h-4 w-4" />
      </button>
      <button type="button" title="删除" onClick={onDelete} className="grid h-10 w-10 place-items-center rounded-md border border-[#d8e2e8] bg-white text-[#8a3c2a]">
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}
