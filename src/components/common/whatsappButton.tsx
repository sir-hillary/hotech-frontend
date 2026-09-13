import { FaWhatsapp } from "react-icons/fa";
import { createWhatsAppLink } from "../../utils/whatsapp";

const WhatsAppButton = () => {
  const handleWhatsAppClick = () => {
    const whatsappUrl = createWhatsAppLink();

    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <button
      type="button"
      onClick={handleWhatsAppClick}
      aria-label="Chat with Hotech on WhatsApp"
      className="
        fixed
        bottom-5
        right-5
        z-50
        flex
        h-14
        w-14
        items-center
        justify-center
        rounded-full
        bg-[#25D366]
        text-white
        shadow-lg
        shadow-black/20
        transition-all
        duration-300
        hover:scale-110
        hover:shadow-xl
        focus:outline-none
        focus:ring-2
        focus:ring-[#25D366]
        focus:ring-offset-2
        focus:ring-offset-[var(--hotech-bg)]
        sm:bottom-6
        sm:right-6
      "
    >
      <FaWhatsapp className="h-7 w-7" aria-hidden="true" />
    </button>
  );
};

export default WhatsAppButton;
