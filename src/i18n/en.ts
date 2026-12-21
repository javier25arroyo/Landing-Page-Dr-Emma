import type { Dictionary } from './es';

export const en: Dictionary = {
  nav: {
    services: 'Services',
    clinic: 'Clinic',
    specialist: 'The Specialist',
    faq: 'FAQ',
    bookCta: 'Book a consultation',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    home: 'Home',
    mainNav: 'Main navigation',
    mobileNav: 'Mobile menu',
    footerNav: 'Footer links',
    whatsapp: 'Message us on WhatsApp',
  },
  layout: {
    title: 'Dr. Emmanuela Mata — Dentist in Cartago, Costa Rica',
    description:
      'Cosmetic dentistry, orthodontics, implants and wisdom tooth surgery in Cartago, Costa Rica. Book your consultation with Dr. Emmanuela Mata.',
    skipToContent: 'Skip to content',
  },
  hero: {
    titleLine1: 'Your smile,',
    titleLine2Pre: 'cared for',
    titleLine2Script: 'calmly',
    paragraph:
      "At Dr. Emmanuela Mata's practice in Cartago, every treatment starts with listening to you. Precise dentistry in a serene setting, designed to help you leave dental fear behind.",
    ctaPrimary: 'Book your consultation',
    note: 'Your consultation is with Dr. Emmanuela Mata herself.',
    cardName: 'Dr. Emmanuela Mata',
    cardRole: 'Dental Surgeon',
    imageAlt: 'Dr. Emmanuela Mata, smiling, in green scrubs',
  },
  beforeAfter: {
    titlePre: 'The before and',
    titleScript: 'after',
    paragraph: 'Drag the divider to compare. Every smile tells its own story of transformation.',
    badgeAfter: 'After',
    badgeBefore: 'Before',
    altAfter: 'Smile after treatment',
    altBefore: 'Smile before treatment',
    sliderAriaLabel: 'Compare before and after',
    prevCase: 'Previous case',
    nextCase: 'Next case',
    goToCase: 'View case',
    cases: [
      { slug: 'carillas_dentales', label: 'Dental Veneers' },
      { slug: 'coronas_dentales', label: 'Dental Crowns' },
      { slug: 'protesis_dentales', label: 'Dentures' },
      { slug: 'ortodoncia_carillas', label: 'Orthodontics & Veneers' },
    ],
  },
  services: {
    heading: 'Everything your smile needs, in one place',
    prev: 'Previous service',
    next: 'Next service',
    goTo: 'View service',
    list: [
      {
        n: '01',
        title: 'General Dentistry',
        text: 'Cleanings, fillings, and preventive checkups in a calm, unhurried setting.',
      },
      {
        n: '02',
        title: 'Cosmetic Dentistry',
        text: 'Veneers, whitening, and smile design made to look natural, not artificial.',
      },
      {
        n: '03',
        title: 'Orthodontics',
        text: 'Clear aligners and cosmetic braces with close follow-up at every stage.',
      },
      {
        n: '04',
        title: 'Dental Implants',
        text: 'Tooth replacement with titanium implants and custom porcelain crowns.',
      },
      {
        n: '05',
        title: 'Wisdom Teeth Surgery',
        text: 'Surgery to remove wisdom teeth with comfortable recovery protocols.',
      },
    ],
  },
  clinic: {
    heading: 'A space made to breathe easy',
    paragraph:
      'We designed every corner of the practice to feel more like a retreat than a clinic: warm light, soft scents, and unhurried appointment times.',
    imageAlt: 'Serene interior of the dental practice',
    features: [
      'Sterilization with certified protocols',
      'Low-radiation digital imaging technology',
      'Personalized care, one patient at a time',
    ],
  },
  about: {
    heading: 'Warmth, precision, and zero judgment',
    bio1:
      "I'm Emmanuela Mata, a dental surgeon with over twelve years supporting people who — like many — arrived feeling afraid or embarrassed. My approach is simple: explain everything clearly, respect your pace, and treat you the way I'd want to be treated myself.",
    bio2:
      'What I enjoy most is the cosmetic and restorative side of dentistry: helping every smile look natural and feel like yours. I also spent many years working in dental tourism.',
    imageAlt: 'Dr. Emmanuela Mata with her arms crossed, in green scrubs',
    credentials: [
      { title: 'Dental Surgeon', label: 'Profession' },
      { title: 'Universidad Latina de Costa Rica', label: 'Education' },
      { title: 'Licensed', label: 'Certification' },
    ],
    stats: [
      { value: '12+', label: 'Years of experience' },
      { value: '3,400', label: 'Smiles treated' },
      { value: '4.9', label: 'Average rating' },
    ],
  },
  testimonials: {
    heading: 'Testimonials',
    quote:
      '"I always dreaded the dentist. With Dr. Emmanuela, it was the first time I left an appointment calm and truly smiling."',
    name: 'Valeria Cordero',
    role: 'Smile design',
  },
  faq: {
    heading: 'Before your first visit',
    list: [
      {
        question: 'How do I book my first appointment?',
        answer:
          'You can message us on WhatsApp or fill out the form on this page. We confirm your spot the same day and schedule your consultation with Dr. Emmanuela Mata.',
      },
      {
        question: 'Will it hurt?',
        answer:
          'No. Dr. Emmanuela Mata walks you through every step so the whole process feels calm.',
      },
      {
        question: 'Do you offer sedation?',
        answer: 'Yes, we do. You can talk it over with Dr. Emmanuela Mata during your consultation.',
      },
      {
        question: 'Where are you and what are your hours?',
        answer:
          "We're 500 m north of the Basílica de los Ángeles, on the road to San Blas. We're open Monday to Friday, 9:00–18:00, and Saturdays, 9:00–12:00.",
      },
    ],
  },
  ctaForm: {
    heading: 'Book your consultation',
    paragraph:
      "Tell us what you need and we'll reach out the same day to find the perfect time for you.",
    whatsappLabel: 'WhatsApp',
    addressLabel: 'Address',
    addressValue: '500m north of the Basílica de los Ángeles, on the road to San Blas',
    wazeLabel: 'Get directions with Waze',
    hoursLabel: 'Hours',
    hoursWeekday: 'Mon – Fri · 9:00 – 18:00',
    hoursSaturday: 'Sat · 9:00 – 12:00',
    fieldName: 'Full name',
    fieldNamePlaceholder: 'Your name',
    fieldPhone: 'Phone',
    fieldService: 'Service',
    fieldMessage: 'Message',
    fieldMessagePlaceholder: 'Briefly tell us what you need',
    submit: 'Request my consultation',
    statusSending: 'Sending...',
    statusSuccess: "We received your request. We'll be in touch soon.",
    statusError: "We couldn't send your request. Please try again or message us on WhatsApp.",
    statusUnavailable: 'The form will be available once the email service is configured. You can message us on WhatsApp.',
    whatsappCta: 'I prefer to message on WhatsApp',
    whatsappMessage: "Hi, I'd like to book a consultation.",
    services: [
      { value: 'Valoración inicial (aún no sé qué necesito)', label: "I'm not sure yet, I'd like a consultation" },
      { value: 'Odontología general', label: 'General Dentistry' },
      { value: 'Odontología estética', label: 'Cosmetic Dentistry' },
      { value: 'Ortodoncia', label: 'Orthodontics' },
      { value: 'Implantes dentales', label: 'Dental Implants' },
      { value: 'Cirugía terceras molares', label: 'Wisdom Teeth Surgery' },
    ],
  },
  langSwitcher: {
    esLabel: 'ES',
    enLabel: 'EN',
    esAriaLabel: 'ES, Español',
    enAriaLabel: 'EN, English',
  },
};
