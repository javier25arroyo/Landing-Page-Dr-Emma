import type { Dictionary } from './es';

export const en: Dictionary = {
  nav: {
    services: 'Services',
    clinic: 'Clinic',
    specialist: 'The Specialist',
    testimonials: 'Testimonials',
    faq: 'FAQ',
    bookCta: 'Book a consultation',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    mainNav: 'Main navigation',
    mobileNav: 'Mobile menu',
    footerNav: 'Footer links',
  },
  layout: {
    title: 'Dr. Emmanuela Mata — Trusted Dentistry',
    description:
      'Cosmetic dentistry, orthodontics, and implants in a calm, welcoming space. Book your free consultation with Dr. Emmanuela Mata.',
    skipToContent: 'Skip to content',
  },
  hero: {
    eyebrow: 'Trusted Dentistry',
    titleLine1: 'Your smile,',
    titleLine2Pre: 'cared for',
    titleLine2Script: 'calmly',
    paragraph:
      "At Dr. Emmanuela Mata's practice, every treatment starts with listening to you. Precise dentistry in a serene setting, designed to help you leave dental fear behind.",
    ctaPrimary: 'Book your consultation',
    ctaSecondary: 'View services',
    statYearsValue: '12+',
    statYearsLabel: 'Years of experience',
    statSmilesValue: '3,400',
    statSmilesLabel: 'Smiles treated',
    statRatingValue: '4.9',
    statRatingLabel: 'Average rating',
    cardName: 'Dr. Emmanuela Mata',
    cardRole: 'Dental Surgeon',
    imageAlt: 'Dr. Emmanuela Mata',
  },
  beforeAfter: {
    eyebrow: 'Results',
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
    eyebrow: 'Services',
    heading: 'Everything your smile needs, in one place',
    subheading: 'Clear treatment plans, no surprises, at your own pace.',
    list: [
      {
        n: '01',
        title: 'Cosmetic Dentistry',
        text: 'Veneers, whitening, and smile design made to look natural, not artificial.',
      },
      {
        n: '02',
        title: 'Invisible Orthodontics',
        text: 'Clear aligners and cosmetic braces with close follow-up at every stage.',
      },
      {
        n: '03',
        title: 'Dental Implants',
        text: 'Tooth replacement with titanium implants and custom porcelain crowns.',
      },
      {
        n: '04',
        title: 'General Dentistry',
        text: 'Cleanings, fillings, and preventive checkups in a calm, unhurried setting.',
      },
      {
        n: '05',
        title: 'Endodontics',
        text: 'Root canal treatments with imaging technology to preserve your natural tooth.',
      },
      {
        n: '06',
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
    eyebrow: 'Meet the Specialist',
    heading: 'Warmth, precision, and zero judgment',
    bio1:
      "I'm Emmanuela Mata, a dental surgeon with over twelve years supporting people who — like many — arrived feeling afraid or embarrassed. My approach is simple: explain everything clearly, respect your pace, and treat you the way I'd want to be treated myself.",
    bio2:
      'I specialized in cosmetic dentistry and rehabilitation to restore function without losing the natural look of each smile.',
    imageAlt: 'Dr. Emmanuela Mata',
    credentials: [
      { title: 'Cosmetic Dentistry', label: 'Specialty' },
      { title: 'Universidad Latina de Costa Rica', label: 'Education' },
      { title: 'Licensed', label: 'Certification' },
    ],
  },
  testimonials: {
    eyebrow: 'Testimonials',
    quote:
      '"I always dreaded the dentist. With Dr. Emmanuela, it was the first time I left an appointment calm and truly smiling."',
    name: 'Valeria Cordero',
    role: 'Smile design',
  },
  faq: {
    eyebrow: 'Frequently asked questions',
    heading: 'Before your first visit',
    list: [
      {
        question: 'How do I book my first appointment?',
        answer:
          'You can message us on WhatsApp or fill out the form on this page. We confirm your spot the same day and schedule a free initial consultation.',
      },
      {
        question: 'Do you work with dental insurance?',
        answer: "Message us on WhatsApp at 8708-5037 and we'll gladly give you all the details.",
      },
      {
        question: 'Where are you and what are your hours?',
        answer:
          "We're 500 m north of the Basílica de los Ángeles, on the road to San Blas. We're open Monday to Friday, 9:00–18:00, and Saturdays, 9:00–12:00.",
      },
    ],
  },
  ctaForm: {
    heading: 'Book your free consultation',
    paragraph:
      "Tell us what you need and we'll reach out the same day to find the perfect time for you.",
    whatsappLabel: 'WhatsApp',
    addressLabel: 'Address',
    addressValue: '500m north of the Basílica de los Ángeles, on the road to San Blas',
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
    whatsappCta: 'I prefer to message on WhatsApp',
    whatsappMessage: "Hi, I'd like to book a consultation.",
    services: [
      { value: 'Valoración inicial (aún no sé qué necesito)', label: "I'm not sure yet, I'd like a consultation" },
      { value: 'Odontología estética', label: 'Cosmetic Dentistry' },
      { value: 'Ortodoncia invisible', label: 'Invisible Orthodontics' },
      { value: 'Implantes dentales', label: 'Dental Implants' },
      { value: 'Odontología general', label: 'General Dentistry' },
      { value: 'Endodoncia', label: 'Endodontics' },
      { value: 'Cirugía terceras molares', label: 'Wisdom Teeth Surgery' },
    ],
  },
  langSwitcher: {
    esLabel: 'ES',
    enLabel: 'EN',
    esAriaLabel: 'Español',
    enAriaLabel: 'English',
  },
};
