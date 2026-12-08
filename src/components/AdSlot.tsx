import { getSetting } from "@/lib/catalog";

// Reserved ad space (ADR 0005). Never placed over the player.
// Hidden completely until the admin switches ads on (settings.ads_live = '1').
export default async function AdSlot({ id }: { id: string }) {
  if ((await getSetting("ads_live")) !== "1") return null;
  return <div className="ad-slot" data-slot={id} role="complementary" aria-label="Advertisement space" />;
}
