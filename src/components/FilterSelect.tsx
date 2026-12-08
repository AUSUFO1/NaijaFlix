"use client";

// A dropdown filter that opens the chosen option's link straight away.
// Without JavaScript the small "Go" button submits the form instead.
export default function FilterSelect({ label, value, options }: { label: string; value: string; options: { label: string; href: string }[] }) {
  return (
    <form className="filter-select" action={value} onSubmit={(e) => e.preventDefault()}>
      <label>
        <span>{label}</span>
        <select value={value} aria-label={label} onChange={(e) => { location.href = e.target.value; }}>
          {options.map((o) => <option key={o.href} value={o.href}>{o.label}</option>)}
        </select>
      </label>
    </form>
  );
}
