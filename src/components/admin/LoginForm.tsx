import { ClipboardCheck } from "lucide-react";

interface LoginFormProps {
  username: string;
  password: string;
  message: string;
  onUsernameChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: (event: { preventDefault(): void }) => void;
}

// Render the single-admin login surface without knowing anything about the API implementation.
export default function LoginForm({
  username,
  password,
  message,
  onUsernameChange,
  onPasswordChange,
  onSubmit
}: LoginFormProps) {
  return (
    <form onSubmit={onSubmit} className="fluent-panel max-w-md p-5">
      <div className="mb-4 flex items-center gap-2 text-base font-semibold text-[var(--color-neutral-96)]">
        <ClipboardCheck className="h-5 w-5 text-[var(--color-brand-70)]" />
        管理员登录
      </div>
      <label className="mb-3 block">
        <span className="fluent-label">用户名</span>
        <input value={username} onChange={(event) => onUsernameChange(event.target.value)} className="fluent-input" />
      </label>
      <label className="mb-4 block">
        <span className="fluent-label">密码</span>
        <input
          type="password"
          value={password}
          onChange={(event) => onPasswordChange(event.target.value)}
          className="fluent-input"
        />
      </label>
      <button type="submit" className="fluent-button fluent-button-primary">
        登录
      </button>
      {message && <p className="fluent-message fluent-message-warning mt-3">{message}</p>}
    </form>
  );
}
