import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="footer">
      <Logo />
      <p className="muted">Classic Nollywood, found in one place. Films play from their original YouTube channels.</p>
      <nav aria-label="Footer"><a href="/about">About</a><a href="/contact">Contact</a><a href="/takedown">Takedown</a></nav>
    </footer>
  );
}
