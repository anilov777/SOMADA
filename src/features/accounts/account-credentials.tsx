"use client";

import { useState } from "react";
import AdminIcon from "@/components/admin/admin-icon";
import type { AccountRole } from "./types";

export type AccountCredential = { accountId: string; password: string; deliverTo: string; role: AccountRole };

export default function AccountCredentials({ credential, onDismiss }: { credential: AccountCredential; onDismiss: () => void }) {
  const [copyStatus, setCopyStatus] = useState("");
  const roleLabel = credential.role === "faculty" ? "Faculty" : "Class Representative";

  async function copyDetails() {
    try {
      await navigator.clipboard.writeText(`SOMADA ${roleLabel} account\nSign-in ID: ${credential.accountId}\nPassword: ${credential.password}`);
      setCopyStatus("Login details copied.");
    } catch {
      setCopyStatus("Select and copy the sign-in ID and password below.");
    }
  }

  return <section className="account-credentials" aria-labelledby="credential-title">
    <div className="account-credentials-heading"><div><span className="account-credentials-icon"><AdminIcon name="shield" /></span><h2 id="credential-title">{roleLabel} account created</h2><p>Save these login details before dismissing this card. The generated password is shown once.</p></div><button type="button" className="admin-icon-button" aria-label="Dismiss login details" onClick={onDismiss}><AdminIcon name="close" /></button></div>
    <div className="account-credentials-fields"><div><label htmlFor="credential-login">Sign-in ID</label><input id="credential-login" readOnly value={credential.accountId} onFocus={event => event.currentTarget.select()} spellCheck={false} /></div><div><label htmlFor="credential-password">Generated password</label><input id="credential-password" readOnly value={credential.password} onFocus={event => event.currentTarget.select()} autoComplete="off" spellCheck={false} /></div></div>
    <div className="account-credentials-actions"><p>Share securely with {credential.deliverTo}.</p><button type="button" className="admin-primary-button" onClick={copyDetails}>Copy login details</button></div>
    <p className="account-copy-status" role="status">{copyStatus}</p>
  </section>;
}
