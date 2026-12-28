"use client";

import { InlineEdit } from "@/registry/kinema/ui/inline-edit";
import { CopyButton } from "@/registry/kinema/ui/copy-button";
import { toast } from "@/registry/kinema/ui/toast";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** A profile you edit in place: click any value to change it, Enter saves with a tick, and a taken username is rejected with a shake. */
export function Profile01() {
  return (
    <section className="mx-auto max-w-2xl px-5 py-16">
      <div className="overflow-hidden rounded-3xl border bg-card">
        <div className="h-28 bg-[linear-gradient(135deg,oklch(0.62_0.17_265),oklch(0.7_0.15_165))]" />
        <div className="grid gap-6 p-6">
          <div className="-mt-16 flex items-end gap-4">
            <span className="grid size-20 place-items-center rounded-2xl border-4 border-card bg-[linear-gradient(135deg,oklch(0.78_0.15_70),oklch(0.6_0.18_30))] text-2xl font-semibold text-white">AL</span>
            <div className="pb-1 text-2xl font-semibold">
              <InlineEdit label="Name" defaultValue="Ada Lovelace" />
            </div>
          </div>
          <dl className="grid gap-4 sm:grid-cols-[8rem_1fr] sm:gap-y-3">
            <dt className="text-sm text-muted-foreground sm:pt-1">Username</dt>
            <dd className="flex items-center gap-1">
              <span className="text-muted-foreground">@</span>
              <InlineEdit label="Username" defaultValue="ada" onSave={async (v) => { await wait(700); if (v.toLowerCase() === "admin") return false; toast.success("Username updated"); }} />
            </dd>
            <dt className="text-sm text-muted-foreground sm:pt-1">Title</dt>
            <dd><InlineEdit label="Title" defaultValue="Analyst" /></dd>
            <dt className="text-sm text-muted-foreground sm:pt-1">Bio</dt>
            <dd><InlineEdit label="Bio" multiline defaultValue="Writing the first program, one note at a time." /></dd>
            <dt className="text-sm text-muted-foreground sm:pt-1">Location</dt>
            <dd><InlineEdit label="Location" defaultValue="" placeholder="Add a location" /></dd>
            <dt className="text-sm text-muted-foreground sm:pt-1">Profile link</dt>
            <dd className="flex items-center gap-2"><span className="truncate font-mono text-sm">example.app/@ada</span><CopyButton text="https://example.app/@ada" variant="ghost" /></dd>
          </dl>
          <p className="text-xs text-muted-foreground">Try the username “admin” to see a rejected save.</p>
        </div>
      </div>
    </section>
  );
}
