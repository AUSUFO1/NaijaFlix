// Clean wordmark in tall gold capitals with a cinema-screen curve: outer letters a little taller,
// middle letters a little shorter, so top and bottom edges dip toward the centre (like a curved screen).
// Letters rise in one by one on load; no motion for people who ask for reduced motion.
const LETTERS = "NAIJAFLIX".split("");
const SCALE = [1.16, 1.09, 1.04, 1.01, 1, 1.01, 1.04, 1.09, 1.16];

export default function Logo() {
  return (
    <a href="/" className="logo" aria-label="Naijaflix home">
      <span className="logo-word" aria-hidden="true">
        {LETTERS.map((l, i) => (
          <span key={i} style={{ ["--s" as string]: SCALE[i], animationDelay: `${i * 55}ms` }}>{l}</span>
        ))}
      </span>
    </a>
  );
}
