import {
  FaEnvelope,
  FaFacebook,
  FaGithub,
  FaLinkedin,
  FaMapMarkerAlt,
  FaPhone,
  FaWhatsapp,
} from "react-icons/fa";

import type {
  ContactItem,
  SocialLink,
} from "../types/portfolio";

export const contactConfig = {
  whatsapp: {
    number: "254726436088",
    defaultMessage:
      "Hi Hotech, I'd like to discuss a project.",
  },

  email: "h.o.omondi15@gmail.com",
} as const;

export const contactInfo: ContactItem[] = [
  {
    icon: FaEnvelope,
    label: "Email",
    text: contactConfig.email,
    href: `mailto:${contactConfig.email}`,
  },
  {
    icon: FaPhone,
    label: "Phone",
    text: "+2547 26436088",
    href: "tel:+254726436088",
  },
  {
    icon: FaWhatsapp,
    label: "WhatsApp",
    text: "Chat on WhatsApp",
    href: `https://wa.me/${contactConfig.whatsapp.number}`,
  },
  {
    icon: FaMapMarkerAlt,
    label: "Location",
    text: "Nairobi, Kenya",
    href: "#contact",
  },
];

export const companyLinkedIn = "https://www.linkedin.com/company/hotechstudios-254/";

export const socialLinks: SocialLink[] = [
  {
    icon: FaLinkedin,
    label: "LinkedIn",
    href: companyLinkedIn,
  },
  {
    icon: FaGithub,
    label: "GitHub",
    href: "https://github.com/sir-hillary",
  },
  {
    icon: FaFacebook,
    label: "Facebook",
    href: "https://www.facebook.com/profile.php?id=100075875217577",
  },
  {
    icon: FaWhatsapp,
    label: "WhatsApp",
    href: `https://wa.me/${contactConfig.whatsapp.number}`,
  },
];

export const websiteConfig = {
  name: "Hotech",
  location: "Nairobi, Kenya",
} as const;