import type { Metadata } from "next";
import { notFound } from "next/navigation";
import FormPage from "@/components/FormPage";
import { SourceForm } from "@/components/Forms";
import { getFilm } from "@/lib/catalog";

export const metadata: Metadata = { title: "Suggest a better source | Naijaflix", robots: { index: false } };

export default async function SuggestSourcePage({ searchParams }: { searchParams: Promise<{ movie?: string }> }) {
  const { movie } = await searchParams;
  const film = movie ? await getFilm(movie) : undefined;
  if (!film) notFound();
  return (
    <FormPage
      eyebrow="Suggest a better source"
      title={film.title}
      intro={<p>This film now plays from <strong>{film.channel}</strong>. If you know a better upload, such as the producer&apos;s own channel or a clearer copy, paste its YouTube link below. We check every link before we change it.</p>}
    >
      <SourceForm movie={film.slug} />
      <p className="form-back"><a href={`/movie/${film.slug}`}>‹ Back to {film.title}</a></p>
    </FormPage>
  );
}
