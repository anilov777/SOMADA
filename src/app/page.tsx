"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { loginRoles, type LoginRole } from "@/features/demo-auth/login-roles";

function Icon({ name }: { name: "user" | "lock" | "eye" | "hidden" | "back" | "cap" | "book" | "shield" | "flask" }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {name === "user" && <><circle cx="12" cy="7" r="4" /><path d="M3 21v-2a7 5 0 0 1 18 0v2Z" /></>}
    {name === "lock" && <><rect x="4" y="10" width="16" height="12" rx="2" /><path d="M7 10V7a5 5 0 0 1 10 0v3" /></>}
    {(name === "eye" || name === "hidden") && <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" />{name === "hidden" && <path d="m3 3 18 18" />}</>}
    {name === "back" && <path d="m12 5-7 7 7 7M5 12h14" />}
    {name === "cap" && <><path d="m2 8 10-5 10 5-10 5-10-5Zm4 2v6c4 3 8 3 12 0v-6M22 8v7" /></>}
    {name === "book" && <><path d="M12 5v16M3 3c4 0 6 1 9 2 3-1 5-2 9-2v16c-4 0-6 1-9 2-3-1-5-2-9-2V3Z" /></>}
    {name === "shield" && <><path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3Z" /><path d="m8 12 3 3 5-6" /></>}
    {name === "flask" && <><path d="M9 3h6M10 3v7L4 20c-.3.5 0 1 1 1h14c1 0 1.3-.5 1-1l-6-10V3M7 16h10" /></>}
  </svg>;
}

export default function Home() {
  const [selectedRole, setSelectedRole] = useState<LoginRole | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState("");
  const [signingIn, setSigningIn] = useState(false);
  const transitionTimer = useRef<number | null>(null);
  const accountInput = useRef<HTMLInputElement>(null);
  const lastRole = useRef<LoginRole>("classrep");
  const roleButtons = useRef<Partial<Record<LoginRole, HTMLButtonElement>>>({});
  const focusAfterChange = useRef(false);
  const roleDetails = loginRoles.find(role => role.id === selectedRole);

  useEffect(() => () => {
    if (transitionTimer.current !== null) window.clearTimeout(transitionTimer.current);
  }, []);

  useEffect(() => {
    if (!focusAfterChange.current) return;
    focusAfterChange.current = false;
    if (selectedRole) accountInput.current?.focus();
    else roleButtons.current[lastRole.current]?.focus();
  }, [selectedRole]);

  function changeRole(role: LoginRole | null) {
    if (transitionTimer.current !== null || signingIn) return;
    if (role) lastRole.current = role;
    setLeaving(true);
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 160;
    transitionTimer.current = window.setTimeout(() => {
      transitionTimer.current = null;
      focusAfterChange.current = true;
      setSelectedRole(role);
      setShowPassword(false);
      setNotice("");
      setLeaving(false);
    }, duration);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedRole || leaving || signingIn) return;
    const data = new FormData(event.currentTarget);
    if (!String(data.get("accountId") ?? "").trim()) {
      setNotice("Please enter your Account ID.");
      event.currentTarget.querySelector<HTMLInputElement>("#account-id")?.focus();
      return;
    }
    setNotice("");
    setSigningIn(true);
    let navigating = false;
    try {
      const response = await fetch("/api/demo/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ accountId: String(data.get("accountId") ?? ""), password: String(data.get("password") ?? ""), loginRole: selectedRole }) });
      const result = await response.json() as { error?: string; redirectTo?: string };
      if (!response.ok || !result.redirectTo) { setNotice(result.error ?? "Unable to sign in. Please try again."); return; }
      navigating = true;
      window.location.replace(result.redirectTo);
    } catch { setNotice("Unable to reach the system. Please try again."); }
    finally { if (!navigating) setSigningIn(false); }
  }
  return (
    <main className="login-page">
      <div className="login-layout">
      <aside className="login-introduction" aria-label="NU Fairview Laboratory Services">
        <div className="login-crest"><img src="/design/login-logo.png" alt="National University crest" width="107" height="126" /></div>
        <h2>Physics and Circuits <br />Laboratory <br />Management System</h2>
        <p>NU Fairview · Laboratory Services Portal</p>
        <div className="login-access"><Icon name="lock" /><div><strong>Secure Access</strong><span>Authorized personnel only</span></div></div>
      </aside>
      <section className="login-card" aria-labelledby="welcome-title">
        <div key={selectedRole ?? "roles"} className={`login-step${leaving ? " is-leaving" : ""}`} inert={leaving}>
        {roleDetails ? <>
        <button className="login-change-role" type="button" onClick={() => changeRole(null)} disabled={signingIn}><Icon name="back" />Change role</button>
        <div className="welcome"><h1 id="welcome-title">Sign in</h1><div className="login-selected-role"><Icon name={roleDetails.icon} /><span>{roleDetails.label}</span></div><p>{selectedRole === "classrep" ? "Use your NU Student ID and password to continue." : "Use your NU Fairview email and password to continue."}</p></div>
        <form onSubmit={handleSubmit} onChange={() => notice && setNotice("")}>
          <fieldset className="login-fields" disabled={signingIn}>
          <div className="field-group">
            <label htmlFor="account-id">Account ID</label>
            <div className="input-wrap"><span className="field-icon"><Icon name="user" /></span><input ref={accountInput} id="account-id" name="accountId" type="text" placeholder={selectedRole === "classrep" ? "Enter your NU Student ID" : "Enter your NU Fairview email"} autoComplete="username" autoCapitalize="none" spellCheck={false} required aria-describedby="account-hint" /></div>
            <span id="account-hint" className="sr-only">{selectedRole === "classrep" ? "Use your NU Student ID." : "Use your NU Fairview email address."}</span>
          </div>
          <div className="field-group">
            <label htmlFor="password">Password</label>
            <div className="input-wrap"><span className="field-icon"><Icon name="lock" /></span><input id="password" name="password" type={showPassword ? "text" : "password"} placeholder="Password" autoComplete="current-password" required /><button className="password-toggle" type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword}><Icon name={showPassword ? "hidden" : "eye"} /></button></div>
          </div>
          <button className="login-access-help" type="button" onClick={() => setNotice("Contact Head Laboratory for help with your account or password.")}>Forgot password?</button>
          <button className="sign-in" type="submit" disabled={signingIn} aria-busy={signingIn}><span>{signingIn ? "Signing In..." : "Sign In"}</span></button>
          </fieldset>
          <p className="form-notice" role="status">{notice}</p>
        </form>
        </> : <>
          <div className="welcome"><h1 id="welcome-title">Welcome</h1><p>Select your role to sign in to the Laboratory Management System.</p></div>
          <div className="login-role-grid" role="group" aria-label="Choose your role">
            {loginRoles.map(role => <button key={role.id} ref={button => { if (button) roleButtons.current[role.id] = button; else delete roleButtons.current[role.id]; }} className="login-role-option" type="button" aria-label={role.label} onClick={() => changeRole(role.id)}>
              <Icon name={role.icon} /><strong>{role.label}</strong><span>{role.description}</span>
            </button>)}
          </div>
        </>}
        </div>
      </section>
      </div>
    </main>
  );
}
