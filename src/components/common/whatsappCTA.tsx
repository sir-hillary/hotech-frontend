import type { ReactNode } from "react";
import { FaWhatsapp } from "react-icons/fa";
import { createWhatsAppLink } from "../../utils/whatsapp";

interface WhatsAppCTAProps {
  children: ReactNode;
  message?: string;
  className?: string;
  variant?: "default" | "subtle";
}

const WhatsAppCTA = ({
  children,
  message,
  className = "",
  variant = "default",
}: WhatsAppCTAProps) => {
  const handleClick = () => {
    const whatsappUrl = createWhatsAppLink(message);

    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="Contact Hotech on WhatsApp"
      className={`
        inline-flex
        items-center
        gap-2
        rounded-lg
        font-medium
        focus:outline-none
        focus:ring-2
        focus:ring-[#25D366]
        focus:ring-offset-2
        focus:ring-offset-[var(--hotech-bg)]
        ${
          variant === "subtle"
            ? "px-0 py-2 text-sm text-[var(--hotech-text-muted)] transition-colors duration-200 hover:text-[var(--hotech-text)]"
            : "justify-center bg-[#25D366] px-5 py-3 text-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#20bd5a] hover:shadow-md"
        }
        ${className}
      `}
    >
      <FaWhatsapp
        className={`h-5 w-5 ${variant === "subtle" ? "text-[#25D366]" : ""}`}
        aria-hidden="true"
      />

      <span>{children}</span>
    </button>
  );
};

export default WhatsAppCTA;