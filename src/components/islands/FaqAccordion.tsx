import { useId, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { MinusIcon, PlusIcon } from '@phosphor-icons/react';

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
  const uid = useId();

  return (
    <MotionConfig reducedMotion="user">
      <div className="border-t border-b border-black/10">
        {faqs.map((faq, index) => {
          const isOpen = open === index;
          const buttonId = `${uid}-button-${index}`;
          const panelId = `${uid}-panel-${index}`;
          return (
            <div key={faq.question} className="border-b border-black/10 last:border-b-0">
              <h3>
                <button
                  type="button"
                  id={buttonId}
                  onClick={() => setOpen(isOpen ? -1 : index)}
                  className="flex w-full items-center justify-between py-5 text-left"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                >
                  <span className="font-display text-xl font-light text-ink">{faq.question}</span>
                  <span className="ml-4 shrink-0 text-sage-dark">
                    {isOpen ? (
                      <MinusIcon weight="thin" size={24} aria-hidden="true" />
                    ) : (
                      <PlusIcon weight="thin" size={24} aria-hidden="true" />
                    )}
                  </span>
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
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
    </MotionConfig>
  );
}
