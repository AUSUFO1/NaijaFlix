import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="footer">
      <Logo />
      <p className="muted">Classic Nollywood, found in one place. Films play from their original YouTube channels.</p>
      <p className="muted tmdb-note">Posters and film facts from <a href="https://www.themoviedb.org" rel="noopener">TMDB</a>. This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
      <nav aria-label="Footer"><a href="/about">About</a><a href="/contact">Contact</a><a href="/takedown">Takedown</a></nav>
    </footer>
  );
}
