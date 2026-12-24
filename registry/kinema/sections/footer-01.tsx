const columns = [
  { title: "Product", links: ["Features", "Pricing", "Changelog", "Roadmap"] },
  { title: "Company", links: ["About", "Blog", "Careers", "Contact"] },
  { title: "Resources", links: ["Docs", "Help centre", "Status", "API"] },
  { title: "Legal", links: ["Privacy", "Terms", "Security"] },
];

/** Brand blurb, four link columns and a bottom row. */
export function Footer01({ brand = "Acme" }: { brand?: string }) {
  return (
    <footer className="border-t">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-[1.4fr_repeat(4,1fr)]">
        <div className="grid content-start gap-3">
          <a href="#" className="flex items-center gap-2 font-semibold">
            <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">{brand[0]}</span>
            {brand}
          </a>
          <p className="max-w-xs text-sm text-muted-foreground">The calm way to run your support inbox.</p>
        </div>
        {columns.map((c) => (
          <nav key={c.title} aria-label={c.title} className="grid content-start gap-2.5 text-sm">
            <p className="font-medium">{c.title}</p>
            {c.links.map((l) => (
              <a key={l} href="#" className="w-fit text-muted-foreground transition-colors hover:text-foreground">{l}</a>
            ))}
          </nav>
        ))}
      </div>
      <div className="border-t">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-6 text-xs text-muted-foreground">
          <span>© {new Date().getFullYear()} {brand}. All rights reserved.</span>
          <span className="inline-flex items-center gap-2">
            <span className="size-2 rounded-full bg-success" /> All systems normal
          </span>
        </div>
      </div>
    </footer>
  );
}
