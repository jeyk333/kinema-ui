"use client";

import * as React from "react";

import { Button } from "@/registry/kinema/ui/button";
import { SecretField } from "@/registry/kinema/ui/secret-field";
import { toast } from "@/registry/kinema/ui/toast";

const roll = (n: number) => `sk_live_${Array.from({ length: 28 }, (_, i) => "abcdefghjkmnpqrstuvwxyz23456789"[(i * 7 + n * 13) % 31]).join("")}`;

/** API credentials: secret and publishable keys that reveal, copy and roll. Free components only. */
export function ApiKeys02() {
  const [n, setN] = React.useState(1);
  return (
    <section className="mx-auto max-w-2xl px-5 py-12">
      <div className="grid gap-6 rounded-3xl border bg-card p-6">
        <div><h2 className="text-xl font-semibold">API keys</h2><p className="text-sm text-muted-foreground">Keep the secret key on your server. Never ship it to a browser.</p></div>
        <SecretField label="Secret key" value={roll(n)} onRegenerate={() => { setN((x) => x + 1); toast("New secret key created. Update your server."); }} />
        <SecretField label="Publishable key" value={`pk_live_${roll(n + 5).slice(8)}`} />
        <div className="flex items-center justify-between border-t pt-4 text-sm"><span className="text-muted-foreground">Last used 4 minutes ago from 34.201.11.8</span><Button variant="outline" size="sm">View logs</Button></div>
      </div>
    </section>
  );
}
