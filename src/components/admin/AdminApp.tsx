import { LogOut, Plus } from "lucide-react";
import { useEffect, useState } from "react";

import type { NavLink, TutorialSummary } from "../../lib/types";
import LoginForm from "./LoginForm";
import NavEditor from "./NavEditor";
import TutorialEditor from "./TutorialEditor";
import type { ApiNav, ApiTutorials, NavForm } from "./types";

type LoginState = "checking" | "anonymous" | "ready";

// Centralize the blank navigation form so reset and initial state cannot drift.
function emptyNavForm(): NavForm {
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

// Orchestrate backend data loading and delegate individual surfaces to focused child components.
export default function AdminApp() {
  const [state, setState] = useState<LoginState>("checking");
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [tutorials, setTutorials] = useState<TutorialSummary[]>([]);
  const [navLinks, setNavLinks] = useState<NavLink[]>([]);
  const [navForm, setNavForm] = useState<NavForm>(emptyNavForm);

  // Wrap fetch so every admin call gets JSON headers, credentials and a consistent error message.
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

  // Load both admin datasets together because the dashboard is only useful when both panes are fresh.
  async function loadData() {
    const [tutorialData, navData] = await Promise.all([
      fetchJson<ApiTutorials>("/api/admin/tutorials"),
      fetchJson<ApiNav>("/api/admin/nav-links")
    ]);
    setTutorials(tutorialData.tutorials);
    setNavLinks(navData.links);
  }

  // Check the existing session once on mount so users with a valid cookie land directly in the admin workspace.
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

  // Authenticate with the single-admin API and hydrate editor data after a successful login.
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

  // Clear the server cookie and reset local state so no stale protected data remains visible.
  async function logout() {
    await fetch("/api/admin/logout", { method: "POST", credentials: "include" });
    setState("anonymous");
    setTutorials([]);
    setNavLinks([]);
  }

  // Persist only metadata fields; Markdown title and body stay managed by source files.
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

  // Create a new navigation link from the compact command row and then reset the row for the next entry.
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

  // Save an existing navigation link and reload so server-side normalization is reflected immediately.
  async function saveNavLink(link: NavLink) {
    await fetchJson(`/api/admin/nav-links/${link.id}`, {
      method: "PUT",
      body: JSON.stringify(link)
    });
    setMessage(`已保存：${link.title}`);
    await loadData();
  }

  // Delete one navigation link by id and reload the list to preserve the source-of-truth ordering.
  async function deleteLink(id: string) {
    await fetchJson(`/api/admin/nav-links/${id}`, { method: "DELETE" });
    setMessage("导航已删除");
    await loadData();
  }

  if (state === "checking") {
    return <div className="fluent-panel p-5 text-sm text-[var(--color-neutral-64)]">正在检查登录状态...</div>;
  }

  if (state === "anonymous") {
    return (
      <LoginForm
        username={username}
        password={password}
        message={message}
        onUsernameChange={setUsername}
        onPasswordChange={setPassword}
        onSubmit={login}
      />
    );
  }

  return (
    <div className="fluent-stack">
      <div className="fluent-command-bar">
        <p className="fluent-message fluent-message-info m-0">{message || "后台已连接"}</p>
        <button type="button" onClick={logout} className="fluent-button fluent-button-secondary">
          <LogOut className="h-4 w-4" />
          退出
        </button>
      </div>

      <section className="fluent-panel">
        <div className="fluent-panel-header">
          <h2 className="fluent-panel-title">教程元数据</h2>
        </div>
        <div className="fluent-stack p-4">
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

      <section className="fluent-panel">
        <div className="fluent-panel-header">
          <h2 className="fluent-panel-title">直达导航</h2>
        </div>
        <form onSubmit={createNavLink} className="grid gap-3 border-b border-[var(--color-neutral-12)] p-4 lg:grid-cols-[1fr_1fr_140px_110px_40px]">
          <input
            value={navForm.title}
            onChange={(event) => setNavForm((form) => ({ ...form, title: event.target.value }))}
            placeholder="标题"
            className="fluent-input"
          />
          <input
            value={navForm.url}
            onChange={(event) => setNavForm((form) => ({ ...form, url: event.target.value }))}
            placeholder="URL"
            className="fluent-input"
          />
          <input
            value={navForm.category}
            onChange={(event) => setNavForm((form) => ({ ...form, category: event.target.value }))}
            placeholder="分类"
            className="fluent-input"
          />
          <select
            value={navForm.status}
            onChange={(event) => setNavForm((form) => ({ ...form, status: event.target.value }))}
            className="fluent-select"
          >
            <option value="published">发布</option>
            <option value="hidden">隐藏</option>
          </select>
          <button type="submit" title="新增" className="fluent-icon-button bg-[var(--color-brand-60)] text-white">
            <Plus className="h-4 w-4" />
          </button>
        </form>
        <div className="fluent-stack p-4">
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
