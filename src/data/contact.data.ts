import { FaCheck } from "react-icons/fa";
import { FiRotateCcw, FiSend } from "react-icons/fi";
import { OG_IMAGES } from "@/lib";
import type { ContactFormConfig } from "@/features/Contact/contact.types";

// ---- data for the contact form ----
export const CONTACT_FORM_DATA: ContactFormConfig = {
  checkIcon: FaCheck,
  submitIcon: FiSend,
  clearIcon: FiRotateCcw,
  submitLabel: "Send",
  clearLabel: "Clear form",
  sendingLabel: "Sending...",
  successMessage: "Message received. Thanks for getting in touch.",
  errorMessage: "Your message couldn't be sent. Please try again.",
  validationMessage: "Please check the highlighted fields.",
  networkErrorMessage:
    "Unable to connect. Please check your internet connection and try again.",
  notConfiguredMessage: "The contact form is currently unavailable.",
};

// ---- section data ----
export const CONTACT_SECTION_DATA = {
  contactHeadingId: "contact-heading",

  headerSection: {
    id: "contact",
    title: "Contact",
  },
};

// ---- meta data ----
export const CONTACT_META_DATA = {
  title: "Contact",
  description:
    "Get in touch for professional opportunities, questions, or to discuss my work.",
  image: OG_IMAGES.contact,
};

// ---- page data ----
export const CONTACT_PAGE_DATA = {
  headerPage: {
    title: "Contact Me",
    description:
      "I'd be happy to tell you more about my experience, answer your questions, or discuss an opportunity.",
  },
};
