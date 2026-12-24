import RemoteGame from "@/components/remote-game";
import Link from "next/link";

export default function RemotePage() {
  if (!process.env.NEXT_PUBLIC_CONVEX_URL) {
    return (
      <main className="app-shell"><div className="frame">
        <div className="glass card" style={{textAlign: "center", marginTop: "18vh"}}>
          <span className="eyebrow">Remote rooms unavailable</span>
          <h1 className="display" style={{fontSize: 42}}>Play locally instead.</h1>
          <p className="muted">This deployment does not have a Convex backend configured.</p>
          <Link className="btn btn-primary full" href="/">Return home</Link>
        </div>
      </div></main>
    );
  }
  return <RemoteGame />;
}
