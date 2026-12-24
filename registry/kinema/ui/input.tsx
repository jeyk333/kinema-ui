import * as React from "react";

import { cn } from "@/lib/utils";

const fieldBase =
  "w-full min-w-0 rounded-md border border-input bg-background text-sm shadow-xs outline-none transition-[border-color,box-shadow] duration-150 ease-kinema placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/25 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20";

export interface InputProps extends Omit<React.ComponentProps<"input">, "prefix"> {
  /** Content shown inside the field before the text, e.g. an icon or "https://". */
  prefix?: React.ReactNode;
  /** Content shown inside the field after the text, e.g. a unit or a button. */
  suffix?: React.ReactNode;
}

function Input({ className, type, prefix, suffix, ...props }: InputProps) {
  const input = (
    <input
      type={type}
      data-slot="input"
      className={cn(
        fieldBase,
        "h-10 px-3 file:mr-3 file:border-0 file:bg-transparent file:text-sm file:font-medium",
        prefix && "pl-9",
        suffix && "pr-10",
        className
      )}
      {...props}
    />
  );
  if (!prefix && !suffix) return input;
  return (
    <div data-slot="input-group" className="relative flex w-full items-center">
      {prefix && (
        <span className="pointer-events-none absolute left-3 flex items-center text-muted-foreground [&_svg]:size-4">
          {prefix}
        </span>
      )}
      {input}
      {suffix && (
        <span className="absolute right-2 flex items-center text-muted-foreground [&_svg]:size-4">
          {suffix}
        </span>
      )}
    </div>
  );
}

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        fieldBase,
        // Grows with its content in browsers that support field-sizing.
        "flex min-h-20 px-3 py-2 [field-sizing:content] max-h-80 resize-y",
        className
      )}
      {...props}
    />
  );
}

export { Input, Textarea, fieldBase };
