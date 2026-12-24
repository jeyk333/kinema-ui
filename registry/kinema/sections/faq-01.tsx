import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/registry/kinema/ui/accordion";

const faqs = [
  ["How does the free trial work?", "You get every Team feature for 14 days. No card is needed, and you can pick a plan or drop to Starter at the end."],
  ["Can I import my existing conversations?", "Yes. Connect your current help desk or email and we bring over the last 12 months of history, including tags."],
  ["Do you charge for inactive teammates?", "No. You only pay for teammates who signed in during the billing month."],
  ["Where is my data stored?", "In the EU or the US, your choice. Business plans can pin data to a specific region."],
  ["Can I cancel any time?", "Yes. Cancel from Settings in two clicks and export everything before you go."],
];

/** Questions on the right, a short pitch and a contact link on the left. */
export function Faq01() {
  return (
    <section id="faq" className="mx-auto grid max-w-6xl gap-10 px-5 py-20 md:grid-cols-[1fr_1.6fr]">
      <div className="grid content-start gap-3">
        <h2 className="text-3xl font-semibold tracking-tight">Questions, answered</h2>
        <p className="text-muted-foreground">
          Can&apos;t find what you&apos;re looking for? <a href="mailto:hello@example.com" className="font-medium text-foreground underline underline-offset-4">Email us</a> and a real person will reply.
        </p>
      </div>
      <Accordion type="single" collapsible defaultValue="0">
        {faqs.map(([q, a], i) => (
          <AccordionItem key={q} value={String(i)}>
            <AccordionTrigger className="text-base">{q}</AccordionTrigger>
            <AccordionContent className="text-[15px] leading-relaxed">{a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
