"use client";

import { PlusIcon } from "@radix-ui/react-icons";
import { Accordion } from "radix-ui";

const FAQS = [
  { q: "Is it really free?", a: "Yes. There is no subscription and nobody asks for a card." },
  { q: "How many children can I add?", a: "As many as you have. Each one gets their own face, screen and points." },
  {
    q: "Can both parents use it?",
    a: "Yes. Invite a second parent or a carer from Settings. They get their own login and look after the same children.",
  },
  {
    q: "Can kids use it on their own?",
    a: "Yes. Open your family link on a tablet or TV. They tap their face, type a PIN if you set one, and see only their own chores.",
  },
  {
    q: "Can I change what they see?",
    a: "All of it. Start from an age, then change colours, pictures, lettering, size, words and what is on the page. You see it live while you edit.",
  },
  {
    q: "What happens to photos kids upload?",
    a: "Only you can open them, and they are deleted as soon as you have checked the chore. Until then they are encrypted on the server that runs Mylo. Kids can always finish a chore without one.",
  },
];

export function Faq() {
  return (
    <Accordion.Root type="single" collapsible className="px-5 py-6 sm:px-8 lg:border-l lg:py-10">
      {FAQS.map((f) => (
        <Accordion.Item key={f.q} value={f.q} className="border-b last:border-b-0">
          <Accordion.Header>
            <Accordion.Trigger className="group flex w-full items-center justify-between gap-4 py-5 text-left font-medium transition-colors hover:text-accent">
              {f.q}
              <PlusIcon className="shrink-0 text-muted transition-transform duration-200 group-data-[state=open]:rotate-45" />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content className="max-w-prose pb-5 text-secondary data-[state=open]:animate-in data-[state=open]:fade-in-0">
            {f.a}
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
