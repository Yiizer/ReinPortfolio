"use client";

import { useRef, useState } from "react";
import ArrowButton from "@/components/ui/ArrowButton";
import { CONTACT_EMAIL } from "@/data/site";

type Status = "idle" | "submitting" | "success" | "error";

const FORM_ID = process.env.NEXT_PUBLIC_FORMSPREE_ID?.trim() || "mqpkyadj";

const field =
  "w-full rounded-[14px] bg-ground px-4 text-[16px] text-ink placeholder:text-ink-faint outline-none transition-[box-shadow] duration-200 focus:shadow-[0_0_0_2px_var(--copper)]"; // taste-skill-ignore: focus ring on form fields

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<{ text: string; offline: boolean } | null>(null);
  const trap = useRef<HTMLInputElement>(null);

  const mailto = () => {
    const s = encodeURIComponent(subject.trim() || `Inquiry from ${name}`);
    const b = encodeURIComponent(`From: ${name} (${email})\n\n${message}`);
    return `mailto:${CONTACT_EMAIL}?subject=${s}&body=${b}`;
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus("submitting");
    setError(null);
    try {
      const res = await fetch(`https://formspree.io/f/${FORM_ID}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name,
          email,
          subject: subject.trim() || `Inquiry from ${name}`,
          message,
          _gotcha: trap.current?.value ?? "",
        }),
      });
      if (res.ok) {
        setStatus("success");
        return;
      }
      const data = (await res.json().catch(() => null)) as { errors?: { message: string }[] } | null;
      const text = data?.errors?.map((x) => x.message).join(", ");
      setError({ text: text || "The message didn't go through. Please check your details and try again.", offline: false });
      setStatus("error");
    } catch {
      // No connection: say so plainly and hand over a pre-filled email instead of pretending it was sent.
      setError({ text: "Couldn't reach the form service. Your message is still here.", offline: true });
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div className="flex min-h-[420px] flex-col justify-end" aria-live="polite">
        <p className="flex items-center gap-2 text-[15px] text-ink-soft">
          <span aria-hidden className="h-2 w-2 rounded-full bg-led" />
          Sent
        </p>
        <h2 className="display mt-3 text-[clamp(40px,4.4vw,64px)] text-ink">Thanks, {name.split(" ")[0] || "friend"}.</h2>
        <p className="mt-4 max-w-[28rem] text-[17px] leading-[1.55] text-ink">
          Your message is in my inbox. I&apos;ll reply to {email || "you"} as soon as I can.
        </p>
        <div className="mt-8">
          <ArrowButton
            tone="soft"
            onClick={() => {
              setName("");
              setEmail("");
              setSubject("");
              setMessage("");
              setStatus("idle");
            }}
          >
            Send another message
          </ArrowButton>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <h2 className="text-[20px] font-semibold text-ink">Send a message</h2>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="mb-2 block text-[15px] text-ink">Your name</span>
          <input
            name="name"
            type="text"
            required
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={`${field} h-12`}
          />
        </label>
        <label className="block">
          <span className="mb-2 block text-[15px] text-ink">Email</span>
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`${field} h-12`}
          />
        </label>
      </div>
      <label className="block">
        <span className="mb-2 block text-[15px] text-ink">
          What it&apos;s about <span className="text-ink-faint">(optional)</span>
        </span>
        <input
          name="subject"
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="A website, a POS, a system"
          className={`${field} h-12`}
        />
      </label>
      <label className="block">
        <span className="mb-2 block text-[15px] text-ink">Message</span>
        <textarea
          name="message"
          required
          rows={6}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="What does your business need, and where is it getting stuck?"
          className={`${field} min-h-[160px] resize-y py-3`}
        />
      </label>

      {/* spam trap: hidden from people, filled in by bots; Formspree drops those submissions */}
      <input ref={trap} type="text" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

      {error && (
        <div role="alert" className="rounded-[14px] bg-ground-high p-4 text-[15px] leading-snug text-ink">
          <p>{error.text}</p>
          {error.offline && (
            <a href={mailto()} className="mt-2 inline-block font-medium text-copper-hi underline underline-offset-4">
              Send it from your email app instead
            </a>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-4 pt-1">
        <ArrowButton type="submit" disabled={status === "submitting"}>
          {status === "submitting" ? "Sending…" : "Send message"}
        </ArrowButton>
        <p className="text-[14px] text-ink-soft">All fields except the topic are needed.</p>
      </div>
    </form>
  );
}
