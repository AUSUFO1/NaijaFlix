"use client";

import { useActionState } from "react";
import { submitRequest, submitSourceSuggestion, submitTakedown, type FormState } from "@/app/actions";

function Status({ state }: { state: FormState }) {
  if (!state) return null;
  return (
    <div className={state.ok ? "form-ok" : "form-err"} role={state.ok ? "status" : "alert"}>
      <p>{state.message}</p>
      {state.matches && state.matches.length > 0 && (
        <ul className="form-matches">{state.matches.map((m) => <li key={m.href}><a href={m.href}>▶ {m.title}</a></li>)}</ul>
      )}
    </div>
  );
}

// Hidden from people; simple bots fill it in and get ignored.
const Trap = () => (
  <div className="trap" aria-hidden="true">
    <label>Website <input name="website" tabIndex={-1} autoComplete="off" /></label>
  </div>
);

export function RequestForm({ initialTitle = "" }: { initialTitle?: string }) {
  const [state, action, pending] = useActionState(submitRequest, null);
  // We may already have it: show the matches, with a way to send the request anyway.
  if (state?.ok && state.matches) return (
    <div className="form">
      <Status state={state} />
      <form action={action}>
        <Trap />
        <input type="hidden" name="title" value={state.value ?? ""} />
        <input type="hidden" name="force" value="1" />
        <button className="btn btn-ghost" disabled={pending}>{pending ? "Sending…" : "None of these, send my request"}</button>
      </form>
    </div>
  );
  if (state?.ok) return <Status state={state} />;
  return (
    <form action={action} className="form">
      <Trap />
      <label className="field">
        <span>Movie name</span>
        <input name="title" required defaultValue={initialTitle} placeholder="For example: Osuofia in London" />
      </label>
      <label className="field">
        <span>Anything that helps us find it <em>(optional)</em></span>
        <textarea name="note" rows={3} placeholder="Actors, year, a scene you remember" />
      </label>
      <Status state={state} />
      <button className="btn btn-gold" disabled={pending}>{pending ? "Sending…" : "Send request"}</button>
    </form>
  );
}

export function SourceForm({ movie }: { movie: string }) {
  const [state, action, pending] = useActionState(submitSourceSuggestion, null);
  if (state?.ok) return <Status state={state} />;
  return (
    <form action={action} className="form">
      <Trap />
      <input type="hidden" name="movie" value={movie} />
      <label className="field">
        <span>YouTube link to the better upload</span>
        <input name="url" type="url" inputMode="url" required placeholder="https://www.youtube.com/watch?v=…" />
      </label>
      <label className="field">
        <span>Why is it better? <em>(optional)</em></span>
        <textarea name="reason" rows={3} placeholder="For example: official producer channel, full movie, better picture" />
      </label>
      <Status state={state} />
      <button className="btn btn-gold" disabled={pending}>{pending ? "Sending…" : "Send suggestion"}</button>
    </form>
  );
}

export function TakedownForm({ movie }: { movie: string }) {
  const [state, action, pending] = useActionState(submitTakedown, null);
  if (state?.ok) return <Status state={state} />;
  return (
    <form action={action} className="form">
      <Trap />
      <input type="hidden" name="movie" value={movie} />
      <label className="field">
        <span>Your name</span>
        <input name="name" required autoComplete="name" />
      </label>
      <label className="field">
        <span>Email address</span>
        <input name="email" type="email" required autoComplete="email" />
      </label>
      <fieldset className="field">
        <legend>Who are you?</legend>
        <label className="radio"><input type="radio" name="role" value="owner" required /> I own the rights to this film</label>
        <label className="radio"><input type="radio" name="role" value="agent" /> I act for the rights owner</label>
        <label className="radio"><input type="radio" name="role" value="viewer" /> I am a viewer reporting a problem</label>
      </fieldset>
      <label className="field">
        <span>Details</span>
        <textarea name="details" rows={5} required placeholder="Which film, and what you would like us to do" />
      </label>
      <Status state={state} />
      <button className="btn btn-gold" disabled={pending}>{pending ? "Sending…" : "Send request"}</button>
    </form>
  );
}
