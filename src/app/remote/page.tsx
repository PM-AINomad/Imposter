import RemoteGame from "@/components/remote-game";
import Link from "next/link";

export default function RemotePage() {
  if (!process.env.NEXT_PUBLIC_CONVEX_URL) {
    return (
      <main className="screen" data-ground="table">
        <div className="screen-body is-centered">
          <h1 className="title">Online games aren’t available</h1>
          <p className="lede">You can still play together by passing one phone around.</p>
          <Link className="btn" href="/">Play on one phone</Link>
        </div>
      </main>
    );
  }
  return <RemoteGame />;
}
