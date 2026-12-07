import Link from 'next/link';

export interface EducationalSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  links?: { href: string; label: string }[];
}

/** Server-rendered supporting explanations for interactive learning pages. */
export default function EducationalContent({
  sections,
}: {
  sections: EducationalSection[];
}) {
  return (
    <article className="mx-auto mt-12 max-w-5xl space-y-8 px-4 pb-12 text-zinc-700 dark:text-zinc-300 sm:px-6 lg:px-8">
      <h2 className="text-2xl font-bold text-zinc-950 dark:text-white">
        Learn the concepts behind the visualization
      </h2>
      {sections.map((section) => (
        <section key={section.heading} className="space-y-3">
          <h3 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
            {section.heading}
          </h3>
          {section.paragraphs.map((paragraph) => (
            <p key={paragraph} className="leading-7">{paragraph}</p>
          ))}
          {section.bullets && (
            <ul className="list-disc space-y-2 pl-6 leading-7">
              {section.bullets.map((item) => <li key={item}>{item}</li>)}
            </ul>
          )}
          {section.links && (
            <ul className="flex flex-wrap gap-x-5 gap-y-2 pt-1">
              {section.links.map((link) => (
                <li key={link.href}>
                  <Link className="font-medium text-teal-700 underline decoration-teal-500/40 underline-offset-4 dark:text-teal-300" href={link.href}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </article>
  );
}
