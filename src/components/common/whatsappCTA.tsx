import type { ReactNode } from "react";
import { FaWhatsapp } from "react-icons/fa";
import { createWhatsAppLink } from "../../utils/whatsapp";

interface WhatsAppCTAProps {
  children: ReactNode;
  message?: string;
  className?: string;
}

const WhatsAppCTA = ({
  children,
  message,
  className = "",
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
        justify-center
        gap-2
        rounded-lg
        bg-[#25D366]
        px-5
        py-3
        font-medium
        text-white
        shadow-sm
        transition-all
        duration-300
        hover:-translate-y-0.5
        hover:bg-[#20bd5a]
        hover:shadow-md
        focus:outline-none
        focus:ring-2
        focus:ring-[#25D366]
        focus:ring-offset-2
        focus:ring-offset-[var(--hotech-bg)]
        ${className}
      `}
    >
      <FaWhatsapp
        className="h-5 w-5"
        aria-hidden="true"
      />

      <span>{children}</span>
    </button>
  );
};

export default WhatsAppCTA;