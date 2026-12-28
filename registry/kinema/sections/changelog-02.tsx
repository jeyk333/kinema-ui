"use client";

import * as React from "react";

import { Timeline } from "@/registry/kinema/ui/timeline";
import { ChipGroup } from "@/registry/kinema/ui/chip-group";

const ITEMS = [
  { id: "1", date: "Dec 28, 2026", title: "Spreadsheets and code editors", tag: "New", tone: "new" as const, kind: "new", body: <p>Two big ones: a spreadsheet grid with live formulas and a code editor with syntax colours. Both work with the keyboard first.</p> },
  { id: "2", date: "Dec 21, 2026", title: "Faster table sorting", tag: "Improved", tone: "improve" as const, kind: "improve", body: <p>Sorting 10,000 rows is now 4× faster, and rows slide into place instead of jumping.</p> },
  { id: "3", date: "Dec 14, 2026", title: "Date picker focus fix", tag: "Fixed", tone: "fix" as const, kind: "fix", body: <p>Arrow keys no longer lose focus when the month changes.</p> },
  { id: "4", date: "Dec 7, 2026", title: "Dark mode for charts", tag: "Improved", tone: "improve" as const, kind: "improve", body: <p>Every chart now picks colours that pass contrast in both themes.</p> },
  { id: "5", date: "Nov 30, 2026", title: "Sticky notes", tag: "New", tone: "new" as const, kind: "new", body: <p>Drag them around, recolour them, throw them in the bin.</p> },
];

/** A changelog: filter by type with chips, and entries on a timeline that fold open. */
export function Changelog02() {
  const [f, setF] = React.useState<string[]>([]);
  const list = f.length ? ITEMS.filter((i) => f.includes(i.kind)) : ITEMS;
  return (
    <section className="mx-auto max-w-2xl px-5 py-20">
      <h2 className="text-3xl font-semibold tracking-tight">Changelog</h2>
      <p className="mt-2 text-muted-foreground">What we shipped, newest first.</p>
      <ChipGroup className="my-8" label="Filter by type" value={f} onValueChange={setF} options={[{ value: "new", label: "New" }, { value: "improve", label: "Improved" }, { value: "fix", label: "Fixed" }]} />
      <Timeline key={f.join()} items={list} />
    </section>
  );
}
