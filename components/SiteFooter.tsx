const REPO_URL = "https://github.com/alizaaiter27/ai-travel-planner";

// Shown on every page (added in app/layout.tsx).
export default function SiteFooter() {
  return (
    <footer className="foot">
      <p>Places from Google. Plans by AI. Costs are estimates, so check before you go.</p>
      <a href={REPO_URL}>Source code</a>
      <a href={`${REPO_URL}/tree/main/docs/course`}>How it was built</a>
    </footer>
  );
}
