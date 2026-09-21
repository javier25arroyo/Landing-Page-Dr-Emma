export const whatsappUrl = (message: string) =>
  `https://wa.me/50687085037?text=${encodeURIComponent(message)}`;

// Provisional until FormSubmit sends the alias to the Dra.'s mailbox (see the plan, Task 3).
// The Dra.'s address must never be written here: only the alias.
export const FORM_ENDPOINT = 'https://formsubmit.co/ajax/alias-pendiente';
