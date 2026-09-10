import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

const faqs = [
  {
    question: '¿Cómo agendo mi primera cita?',
    answer:
      'Puedes escribirnos por WhatsApp o llenar el formulario de esta página. Confirmamos tu espacio el mismo día y agendamos una valoración inicial sin costo.',
  },
  {
    question: '¿Trabajan con seguros dentales?',
    answer: 'Escríbenos por WhatsApp al 8708-5037 y con gusto te damos todos los detalles.',
  },
  {
    question: 'Agenda tu cita para valorarte',
    answer: 'Escríbenos por WhatsApp al 8708-5037 y con gusto te damos todos los detalles.',
  },
];

export default function FaqAccordion() {
  const [open, setOpen] = useState(0);

  return (
    <div className="border-t border-b border-black/10">
      {faqs.map((faq, index) => {
        const isOpen = open === index;
        return (
          <div key={faq.question} className="border-b border-black/10 last:border-b-0">
            <button
              type="button"
              onClick={() => setOpen(isOpen ? -1 : index)}
              className="flex w-full items-center justify-between py-5 text-left"
              aria-expanded={isOpen}
            >
              <span className="font-display text-xl font-light text-ink">{faq.question}</span>
              <span className="text-2xl text-sage-dark">{isOpen ? '−' : '+'}</span>
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: 'easeInOut' }}
                  className="overflow-hidden"
                >
                  <p className="pb-6 text-ink-soft">{faq.answer}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
