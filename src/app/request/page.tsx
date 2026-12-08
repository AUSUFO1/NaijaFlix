import type { Metadata } from "next";
import FormPage from "@/components/FormPage";
import { RequestForm } from "@/components/Forms";

export const metadata: Metadata = { title: "Request a movie | Naijaflix", description: "Tell us an old Nollywood film you want to watch. No login needed." };

export default async function RequestPage({ searchParams }: { searchParams: Promise<{ title?: string }> }) {
  const { title } = await searchParams;
  return (
    <FormPage eyebrow="Request a movie" title="Can't find a movie?" intro={<p>Tell us the name and we will look for it. No login needed.</p>}>
      <RequestForm initialTitle={title?.slice(0, 200) ?? ""} />
    </FormPage>
  );
}
