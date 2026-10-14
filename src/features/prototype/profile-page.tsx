import type { DemoUser } from "@/features/demo-auth/types";
import "./prototype.css";
export default function ProfilePage({ user }: { user: DemoUser }) {
  return <main className="proto-page" aria-label="My Profile"><section className="account-panel"><header className="account-panel-heading workspace-section-heading"><h1>My Profile</h1></header><div className="proto-panel-body"><h2>{user.displayName}</h2><dl className="proto-details">{[["Sign-in ID",user.accountId],["Account role",user.role.replaceAll("-"," ")],["Account status","Active"],["Laboratory access",user.role==="headlab"?"Physics and Circuits":user.role==="physics-staff"?"Physics Laboratory":user.role==="circuits-staff"?"Circuits Laboratory":"Assigned classes and permitted requests"]].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></div></section></main>;
}
