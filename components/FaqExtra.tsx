import { liveFaqExtra } from "@/lib/faq-extra";
import { titleCase } from "@/lib/titleCase";

/** Extra questions the shop system may add (data/faq-extra.json), at the end of /contact/. Nothing when there are none.
 *  Questions show in Title Case like every other question on the site; the data file keeps them as written. */
export default function FaqExtra() {
  const extra = liveFaqExtra();
  if (extra.length === 0) return null;
  return (
    <section id="questions" className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8" aria-labelledby="faq-extra-h">
      <h2 id="faq-extra-h" className="font-display text-3xl text-espresso">
        More Questions
      </h2>
      <div className="mt-6 space-y-3">
        {extra.map((q) => (
          <details key={q.code} className="rounded-lg bg-sand p-4" data-faq-extra={q.code}>
            <summary className="cursor-pointer font-medium text-espresso">{titleCase(q.question)}</summary>
            <p className="mt-2 text-cocoa">{q.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
