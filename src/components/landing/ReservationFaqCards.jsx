import { useState } from 'react';
import { ChevronDown, CircleHelp } from 'lucide-react';

const FAQS = [
  {
    question: 'How do I find an available room or desk?',
    answer: 'Choose a date, time, and capacity in the availability view. Only spaces you are allowed to use within your organization are shown.',
  },
  {
    question: 'Do reservations need approval?',
    answer: 'Some rooms and shared suites have an approval workflow. You can review the required reviewers before submitting a request.',
  },
  {
    question: 'When is my reservation confirmed?',
    answer: 'A request becomes confirmed as soon as all required reviewers approve it. Its live status is always visible in your reservations.',
  },
  {
    question: 'Can I change or cancel a reservation?',
    answer: 'Use the reservation actions to modify or cancel an upcoming booking. Available options depend on its current approval status.',
  },
];

export function ReservationFaqCards() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className="mx-auto mt-16 w-full max-w-[860px]"
    >
      <div className="mb-8 text-center">
        <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--brand-primary)]">
          <CircleHelp className="h-4 w-4" aria-hidden="true" />
          Good to know
        </span>
        <h2
          id="faq-title"
          className="mt-3 font-editorial text-[clamp(2rem,3.5vw,2.75rem)] font-medium leading-tight tracking-[-0.03em] text-[var(--text-primary)]"
        >
          Frequently asked questions
        </h2>
      </div>

      <div className="space-y-3.5">
        {FAQS.map((faq, index) => {
          const isOpen = openIndex === index;
          return (
            <details
              key={faq.question}
              open={isOpen}
              onToggle={(event) => {
                if (event.currentTarget.open) setOpenIndex(index);
              }}
              className={`group rounded-[18px] border transition-colors duration-200 ${
                isOpen
                  ? 'border-[var(--brand-primary)]/40 bg-[var(--brand-pale)]/70'
                  : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--brand-primary)]/30'
              }`}
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 text-[20px] font-semibold leading-snug text-[var(--text-primary)] sm:px-7 sm:text-[22px]">
                <span>{faq.question}</span>
                <span
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border transition-all duration-200 ${
                    isOpen
                      ? 'rotate-180 border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--brand-primary)]'
                  }`}
                  aria-hidden="true"
                >
                  <ChevronDown className="h-4 w-4" />
                </span>
              </summary>
              <div className="px-6 pb-6 pt-0 text-base leading-relaxed text-[var(--text-secondary)] sm:px-7">
                {faq.answer}
              </div>
            </details>
          );
        })}
      </div>
    </section>
  );
}
