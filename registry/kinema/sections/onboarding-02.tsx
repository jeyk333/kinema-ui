"use client";

import * as React from "react";

import { Button } from "@/registry/kinema/ui/button";
import { EmptyState } from "@/registry/kinema/ui/empty-state";
import { OnboardingChecklist } from "@/registry/kinema/ui/onboarding-checklist";

/** A first-run workspace: a setup checklist beside an empty project list that invites the first action. */
export function Onboarding02() {
  const [done, setDone] = React.useState<string[]>(["account"]);
  const [projects, setProjects] = React.useState<string[]>([]);
  const add = () => { setProjects((p) => [...p, `Untitled project ${p.length + 1}`]); setDone((d) => (d.includes("project") ? d : [...d, "project"])); };
  return (
    <section className="mx-auto grid max-w-5xl gap-6 px-5 py-14 lg:grid-cols-[22rem_1fr]">
      <OnboardingChecklist
        title="Set up your workspace"
        done={done}
        onDoneChange={setDone}
        tasks={[
          { id: "account", title: "Create your account", description: "You're in. Nice." },
          { id: "project", title: "Start a project", description: "Projects hold your files and tasks.", action: { label: "New project", onClick: add } },
          { id: "invite", title: "Invite a teammate", description: "Work is better with someone to ping.", action: { label: "Copy invite link" } },
          { id: "connect", title: "Connect your calendar", description: "So deadlines show up where you look.", action: { label: "Connect" } },
        ]}
      />
      <div className="rounded-3xl border bg-card p-6">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-semibold tracking-tight">Projects</h2>
          {projects.length > 0 && <Button size="sm" onClick={add}>New project</Button>}
        </div>
        {projects.length === 0 ? (
          <EmptyState art="files" title="No projects yet" description="Start one to bring your files, tasks and notes together in one place." actions={<Button onClick={add}>New project</Button>} />
        ) : (
          <ul className="grid gap-2">
            {projects.map((p) => <li key={p} className="flex items-center justify-between rounded-xl border px-4 py-3 text-sm"><span className="font-medium">{p}</span><span className="text-xs text-muted-foreground">Just now</span></li>)}
          </ul>
        )}
      </div>
    </section>
  );
}
