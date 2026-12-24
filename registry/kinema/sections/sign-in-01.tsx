"use client";

import * as React from "react";
import { Eye, EyeOff, KeyRound, Mail } from "lucide-react";

import { Button } from "@/registry/kinema/ui/button";
import { Input } from "@/registry/kinema/ui/input";
import { Label } from "@/registry/kinema/ui/label";
import { Checkbox } from "@/registry/kinema/ui/checkbox";
import { toast } from "@/registry/kinema/ui/toast";

/** Sign-in card: email and password with show/hide, remember me, magic link and SSO options. */
export function SignIn01({ brand = "Acme" }: { brand?: string }) {
  const [show, setShow] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");

  return (
    <div className="mx-auto grid w-full max-w-sm gap-6 rounded-2xl border bg-card p-7 shadow-[0_24px_60px_-30px_rgb(0_0_0/0.3)]">
      <div className="grid justify-items-center gap-2 text-center">
        <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground">{brand[0]}</span>
        <h1 className="text-xl font-semibold tracking-tight">Welcome back</h1>
        <p className="text-sm text-muted-foreground">Sign in to your {brand} account</p>
      </div>

      <div className="grid gap-2">
        <Button variant="outline" className="w-full"><KeyRound /> Continue with SSO</Button>
        <Button variant="outline" className="w-full" onClick={() => toast.success("Magic link sent", { description: "Check your inbox to sign in." })}><Mail /> Email me a sign-in link</Button>
      </div>

      <div className="flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" /></div>

      <form
        className="grid gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          if (String(data.get("password")).length < 8) {
            setError("Password must be at least 8 characters.");
            return;
          }
          setError("");
          setLoading(true);
          setTimeout(() => { setLoading(false); toast.success("Signed in"); }, 1200);
        }}
      >
        <div className="grid gap-2">
          <Label htmlFor="si-email">Email</Label>
          <Input id="si-email" name="email" type="email" autoComplete="email" required placeholder="you@company.com" />
        </div>
        <div className="grid gap-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="si-password">Password</Label>
            <a href="#forgot" className="text-xs text-muted-foreground hover:text-foreground">Forgot password?</a>
          </div>
          <Input
            id="si-password"
            name="password"
            type={show ? "text" : "password"}
            autoComplete="current-password"
            required
            aria-invalid={!!error || undefined}
            aria-describedby={error ? "si-error" : undefined}
            suffix={
              <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} className="inline-flex size-7 items-center justify-center rounded-md hover:bg-accent hover:text-foreground">
                {show ? <EyeOff /> : <Eye />}
              </button>
            }
          />
          {error && <p id="si-error" className="text-xs text-destructive">{error}</p>}
        </div>
        <Label className="font-normal"><Checkbox name="remember" defaultChecked /> Keep me signed in</Label>
        <Button type="submit" className="w-full" loading={loading} loadingText="Signing in">Sign in</Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        New to {brand}? <a href="#sign-up" className="font-medium text-foreground underline-offset-4 hover:underline">Create an account</a>
      </p>
    </div>
  );
}
