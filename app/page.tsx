import RotatingEarth from "@/components/rotating-earth";

export default function Home() {
  return (
    <main className="page">
      <header className="masthead">
        <p className="eyebrow">Pale Blue Dot</p>
        <h1>An Earth drawn in dots</h1>
        <p className="subtitle">
          A rotating, stippled globe plotted live with D3&rsquo;s orthographic projection.
          Drag to spin it; scroll to zoom.
        </p>
      </header>

      <RotatingEarth />

      <footer className="note">Natural Earth land data · Rendered on canvas</footer>
    </main>
  );
}
