"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { MoreHorizontal, UserPlus } from "lucide-react";

import { Button } from "@/registry/kinema/ui/button";
import { TagInput } from "@/registry/kinema/ui/tag-input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/kinema/ui/select";
import { toast } from "@/registry/kinema/ui/toast";
import { useReducedMotion } from "@/lib/motion";

type M = { email: string; name: string; role: string; pending?: boolean };
const START: M[] = [
  { email: "maya@acme.example", name: "Maya Chen", role: "Owner" },
  { email: "arjun@acme.example", name: "Arjun Rao", role: "Admin" },
  { email: "lena@acme.example", name: "Lena Fox", role: "Member" },
];

/** Team members: paste several emails to invite at once, change roles inline, and pending invites slide in. */
export function Members01() {
  const reduce = useReducedMotion();
  const [members, setMembers] = React.useState(START);
  const [emails, setEmails] = React.useState<string[]>([]);
  const [role, setRole] = React.useState("Member");
  const invite = () => {
    setMembers((m) => [...m, ...emails.filter((e) => !m.some((x) => x.email === e)).map((e) => ({ email: e, name: e.split("@")[0], role, pending: true }))]);
    toast.success(`Invited ${emails.length} ${emails.length === 1 ? "person" : "people"}`);
    setEmails([]);
  };
  return (
    <section className="mx-auto w-full max-w-3xl px-5 py-10">
      <div className="rounded-2xl border bg-card">
        <header className="border-b p-5">
          <h2 className="font-semibold">Members</h2>
          <p className="text-sm text-muted-foreground">Invite teammates by email. Paste a list to add many at once.</p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-start">
            <TagInput aria-label="Emails to invite" className="flex-1" value={emails} onValueChange={setEmails} placeholder="name@company.com" validate={(t) => (/^\S+@\S+\.\S+$/.test(t) ? null : `${t} isn't an email address.`)} />
            <Select value={role} onValueChange={setRole}>
              <SelectTrigger aria-label="Role" className="sm:w-32"><SelectValue /></SelectTrigger>
              <SelectContent>{["Admin", "Member", "Guest"].map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
            </Select>
            <Button disabled={!emails.length} onClick={invite}><UserPlus className="size-4" /> Invite</Button>
          </div>
        </header>
        <ul className="divide-y">
          <AnimatePresence initial={false}>
            {members.map((m) => (
              <motion.li key={m.email} layout initial={reduce ? false : { opacity: 0, height: 0, backgroundColor: "color-mix(in oklch, var(--success) 15%, transparent)" }} animate={{ opacity: 1, height: "auto", backgroundColor: "rgba(0,0,0,0)" }} exit={{ opacity: 0, height: 0 }} transition={{ type: "spring", visualDuration: 0.35, bounce: 0, backgroundColor: { duration: 1.5 } }} className="flex items-center gap-3 px-5 py-3">
                <span className="grid size-9 place-items-center rounded-full bg-muted text-xs font-semibold uppercase">{m.name.slice(0, 2)}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{m.name} {m.pending && <span className="ml-1 rounded-full bg-warning/15 px-1.5 py-0.5 text-[10px] font-medium text-warning">Pending</span>}</p>
                  <p className="truncate text-xs text-muted-foreground">{m.email}</p>
                </div>
                {m.role === "Owner" ? <span className="text-sm text-muted-foreground">Owner</span> : (
                  <Select value={m.role} onValueChange={(r) => setMembers((list) => list.map((x) => (x.email === m.email ? { ...x, role: r } : x)))}>
                    <SelectTrigger aria-label={`Role for ${m.name}`} className="h-8 w-28 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>{["Admin", "Member", "Guest"].map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
                  </Select>
                )}
                <Button variant="ghost" size="icon" className="size-8" aria-label={`Remove ${m.name}`} disabled={m.role === "Owner"} onClick={() => { const prev = members; setMembers((l) => l.filter((x) => x.email !== m.email)); toast(`Removed ${m.name}`, { action: { label: "Undo", onClick: () => setMembers(prev) } }); }}><MoreHorizontal className="size-4" /></Button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>
    </section>
  );
}
