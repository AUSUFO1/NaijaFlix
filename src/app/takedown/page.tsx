import type { Metadata } from "next";
import FormPage from "@/components/FormPage";
import { TakedownForm } from "@/components/Forms";
import { getFilm } from "@/lib/catalog";

export const metadata: Metadata = { title: "Report or request removal | Naijaflix", description: "Rights owners can ask us to remove a film. We act quickly." };

export default async function TakedownPage({ searchParams }: { searchParams: Promise<{ movie?: string }> }) {
  const { movie } = await searchParams;
  const film = movie ? await getFilm(movie) : undefined;
  return (
    <FormPage
      eyebrow="Report or request removal"
      title={film ? film.title : "Request removal"}
      intro={
        <>
          <p>Films on Naijaflix play from their own YouTube channels. If you own the rights to a film and do not want it listed here, tell us and we will remove it promptly.</p>
          <p className="muted">Viewers can also use this form to report a broken or wrong video.</p>
        </>
      }
    >
      <TakedownForm movie={film?.slug ?? ""} />
    </FormPage>
  );
}
