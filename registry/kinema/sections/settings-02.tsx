"use client";

import { AvatarUpload } from "@/registry/kinema/ui/avatar-upload";
import { Button } from "@/registry/kinema/ui/button";
import { MorphSwitch } from "@/registry/kinema/ui/morph-switch";
import { toast } from "@/registry/kinema/ui/toast";

/** Account preferences: photo upload, a name field and switches that morph. Free components only. */
export function Settings02() {
  const prefs = [["Weekly summary email", "A short recap every Monday", true], ["Product updates", "New features, at most twice a month", false], ["Mentions on mobile", "Push when someone @mentions you", true], ["Show me as online", "Others see a green dot", true]] as const;
  return (
    <section className="mx-auto max-w-2xl px-5 py-12">
      <div className="grid gap-8 rounded-3xl border bg-card p-6">
        <div><h2 className="text-xl font-semibold">Account</h2><p className="text-sm text-muted-foreground">How you appear and what we send you.</p></div>
        <AvatarUpload name="Jamie Rivera" />
        <label className="grid gap-1.5 text-sm font-medium">Display name<input defaultValue="Jamie Rivera" className="h-10 rounded-lg border bg-background px-3 font-normal outline-none focus:ring-2 focus:ring-ring" /></label>
        <ul className="grid divide-y">
          {prefs.map(([t, d, on]) => (
            <li key={t} className="flex items-center justify-between gap-4 py-3"><span><span className="block text-sm font-medium">{t}</span><span className="text-xs text-muted-foreground">{d}</span></span><MorphSwitch defaultChecked={on} aria-label={t} /></li>
          ))}
        </ul>
        <div className="flex justify-end gap-2"><Button variant="ghost">Cancel</Button><Button onClick={() => toast.success("Settings saved")}>Save changes</Button></div>
      </div>
    </section>
  );
}
