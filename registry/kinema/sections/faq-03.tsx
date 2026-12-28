"use client";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/registry/kinema/ui/accordion";
import { FeedbackWidget } from "@/registry/kinema/ui/feedback-widget";

const QA = [
  ["Can I change plans later?", "Yes. Upgrades apply straight away and downgrades at the end of your billing period."],
  ["Do you offer refunds?", "Within 30 days, no questions. Email us and it's done the same day."],
  ["Is my data private?", "Your data is encrypted at rest and in transit, and we never sell it or train models on it."],
  ["Can I export everything?", "One click gives you a ZIP of JSON and CSV files, any time."],
];

/** An FAQ with a floating feedback pill for questions it doesn't answer. Free components only. */
export function Faq03() {
  return (
    <section className="relative mx-auto min-h-[560px] max-w-2xl px-5 py-16">
      <h2 className="text-3xl font-semibold tracking-tight">Questions</h2>
      <Accordion type="single" collapsible className="mt-6">
        {QA.map(([q, a]) => <AccordionItem key={q} value={q}><AccordionTrigger>{q}</AccordionTrigger><AccordionContent>{a}</AccordionContent></AccordionItem>)}
      </Accordion>
      <FeedbackWidget question="Did this answer your question?" />
    </section>
  );
}
