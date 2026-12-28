"use client";

import * as React from "react";
import { motion } from "motion/react";
import { PartyPopper } from "lucide-react";

import { FormWizard } from "@/registry/kinema/ui/form-wizard";
import { PhoneInput } from "@/registry/kinema/ui/phone-input";
import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

const field = "h-10 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring";
const ROLES = ["Engineering", "Design", "Product", "Marketing", "Founder", "Other"];
const SIZES = ["Just me", "2 to 10", "11 to 50", "51+"];

/** Three-step sign-up: account, about you, workspace. Steps slide, checks shake, and finishing celebrates. */
export function SignUp02() {
  const reduce = useReducedMotion();
  const [f, setF] = React.useState({ name: "", email: "", role: "", size: "", workspace: "" });
  const [done, setDone] = React.useState(false);
  const up = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });
  const slug = f.workspace.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  if (done)
    return (
      <section className="grid min-h-[560px] place-items-center px-5 py-16">
        <motion.div initial={reduce ? false : { opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", bounce: 0.4 }} className="grid max-w-sm justify-items-center gap-3 text-center" role="status">
          <span className="grid size-14 place-items-center rounded-full bg-primary text-primary-foreground"><PartyPopper className="size-6" /></span>
          <h2 className="text-2xl font-semibold">Welcome, {f.name.split(" ")[0]}</h2>
          <p className="text-muted-foreground">Your workspace <strong className="text-foreground">{slug}.example.app</strong> is ready.</p>
        </motion.div>
      </section>
    );

  return (
    <section className="grid min-h-[560px] place-items-center px-5 py-16">
      <div className="w-full max-w-md">
        <h2 className="mb-6 text-center text-2xl font-semibold tracking-tight">Create your account</h2>
        <FormWizard
          finishLabel="Create workspace"
          onFinish={() => setDone(true)}
          steps={[
            {
              id: "account",
              title: "Account",
              validate: () => (!f.name.trim() ? "Add your name." : !/^\S+@\S+\.\S+$/.test(f.email) ? "Enter a valid email." : null),
              content: (
                <div className="grid gap-3">
                  <label className="grid gap-1.5 text-sm font-medium">Full name<input className={field} value={f.name} onChange={up("name")} autoComplete="name" /></label>
                  <label className="grid gap-1.5 text-sm font-medium">Work email<input className={field} type="email" value={f.email} onChange={up("email")} autoComplete="email" /></label>
                  <PhoneInput label="Phone (optional)" className="max-w-none" />
                </div>
              ),
            },
            {
              id: "about",
              title: "About you",
              validate: () => (!f.role ? "Pick what you do." : !f.size ? "Pick your team size." : null),
              content: (
                <div className="grid gap-4">
                  <fieldset className="grid gap-2"><legend className="mb-2 text-sm font-medium">What do you do?</legend>
                    <div className="flex flex-wrap gap-2">{ROLES.map((r) => <button key={r} type="button" aria-pressed={f.role === r} onClick={() => setF({ ...f, role: r })} className={cn("rounded-full border px-3 py-1.5 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring", f.role === r ? "border-primary bg-primary text-primary-foreground" : "hover:bg-accent")}>{r}</button>)}</div>
                  </fieldset>
                  <fieldset className="grid gap-2"><legend className="mb-2 text-sm font-medium">Team size</legend>
                    <div className="grid grid-cols-4 gap-2">{SIZES.map((s) => <button key={s} type="button" aria-pressed={f.size === s} onClick={() => setF({ ...f, size: s })} className={cn("rounded-lg border px-2 py-2 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring", f.size === s ? "border-primary bg-primary/10 font-medium" : "hover:bg-accent")}>{s}</button>)}</div>
                  </fieldset>
                </div>
              ),
            },
            {
              id: "workspace",
              title: "Workspace",
              validate: () => (slug.length < 3 ? "Workspace name needs at least 3 letters." : null),
              content: (
                <div className="grid gap-2">
                  <label className="grid gap-1.5 text-sm font-medium">Workspace name<input className={field} value={f.workspace} onChange={up("workspace")} placeholder="Acme Inc" /></label>
                  <p className="text-sm text-muted-foreground">Your address: <span className="font-mono text-foreground">{slug || "acme"}.example.app</span></p>
                </div>
              ),
            },
          ]}
        />
      </div>
    </section>
  );
}
