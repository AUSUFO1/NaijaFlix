import Header from "./Header";
import Footer from "./Footer";

// Shared layout for the simple visitor pages (request, suggest a source, takedown).
export default function FormPage({ eyebrow, title, intro, children }: { eyebrow: string; title: string; intro: React.ReactNode; children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="form-page">
        <p className="eyebrow gold">{eyebrow}</p>
        <h1 className="movie-title">{title}</h1>
        <div className="form-intro">{intro}</div>
        {children}
      </main>
      <Footer />
    </>
  );
}
