import { Globe, Keyboard, Layers, MessageSquare, ShieldCheck, Workflow } from "lucide-react";

const items = [
  { icon: MessageSquare, title: "Every channel", body: "Email, chat and social messages land in one shared inbox." },
  { icon: Workflow, title: "Automations", body: "Tag, assign and close conversations with simple rules." },
  { icon: Keyboard, title: "Keyboard first", body: "Shortcuts for everything, and a ⌘K menu to find anything." },
  { icon: Layers, title: "Saved replies", body: "Answer common questions with one click and stay consistent." },
  { icon: Globe, title: "Help centre", body: "Publish answers so customers can help themselves." },
  { icon: ShieldCheck, title: "Secure", body: "Two-factor sign-in, roles and an audit log built in." },
];

/** Three-column grid of features with icons. */
export function Features02() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20">
      <div className="mx-auto mb-14 grid max-w-2xl gap-3 text-center">
        <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Small details that add up</h2>
        <p className="text-muted-foreground">Thoughtful features that save your team a few minutes on every conversation.</p>
      </div>
      <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((f) => (
          <div key={f.title} className="group flex gap-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border bg-card shadow-xs transition-[transform,box-shadow] duration-300 ease-kinema group-hover:-translate-y-0.5 group-hover:shadow-md">
              <f.icon className="size-5 text-primary" />
            </span>
            <div className="grid gap-1">
              <h3 className="font-semibold">{f.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{f.body}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
