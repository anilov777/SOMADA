import type { DemoUser } from "@/features/demo-auth/types";
import "./prototype.css";
export default function ProfilePage({ user }: { user: DemoUser }) {
  return <main className="proto-page"><header className="proto-heading"><div><h1>My Profile</h1><p>Your system identity and laboratory access.</p></div></header><section className="account-panel"><div className="proto-panel-body"><h2>{user.displayName}</h2><dl className="proto-details">{[["Sign-in ID",user.accountId],["Account role",user.role.replaceAll("-"," ")],["Account status","Active"],["Laboratory access",user.role==="headlab"?"Physics and Circuits":user.role==="physics-staff"?"Physics Laboratory":user.role==="circuits-staff"?"Circuits Laboratory":"Assigned classes and permitted requests"]].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><p>Contact Head Laboratory to update identity or class assignments.</p></div></section></main>;
}
