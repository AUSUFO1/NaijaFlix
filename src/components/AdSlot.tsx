// Reserved, fixed-height, empty until ads go live (ADR 0005). Never placed over the player.
export default function AdSlot({ id }: { id: string }) {
  return <div className="ad-slot" data-slot={id} role="complementary" aria-label="Advertisement space" />;
}
