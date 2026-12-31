import LineMap from "@/components/LineMap";

// A short message on a pane of glass, with one line passing under it: used
// while a trip opens, and when a page or trip can't be shown.
export default function Message({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="view lone">
      <LineMap kind="pass" />
      <h1>{title}</h1>
      <div className="glass">
        <span className="bead" aria-hidden="true" />
        {children}
      </div>
    </div>
  );
}
