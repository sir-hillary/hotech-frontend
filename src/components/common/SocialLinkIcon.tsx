import { Globe } from "lucide-react";
import {
  FaFacebook,
  FaGithub,
  FaInstagram,
  FaLinkedin,
  FaTelegram,
  FaTiktok,
  FaTwitter,
  FaWhatsapp,
  FaYoutube,
} from "react-icons/fa";
import type { IconType } from "react-icons";

const socialIcons: Record<string, IconType> = {
  linkedin: FaLinkedin,
  github: FaGithub,
  twitter: FaTwitter,
  facebook: FaFacebook,
  instagram: FaInstagram,
  youtube: FaYoutube,
  tiktok: FaTiktok,
  whatsapp: FaWhatsapp,
  telegram: FaTelegram,
};

interface SocialLinkIconProps {
  iconKey?: string;
  fallbackIcon?: IconType;
  className?: string;
  size?: number;
}

const SocialLinkIcon = ({
  iconKey,
  fallbackIcon,
  className,
  size = 20,
}: SocialLinkIconProps) => {
  if (fallbackIcon) {
    const FallbackIcon = fallbackIcon;
    return (
      <FallbackIcon
        size={size}
        aria-hidden="true"
        className={className}
      />
    );
  }

  const Icon = iconKey ? socialIcons[iconKey] : undefined;
  if (Icon) {
    return (
      <Icon
        size={size}
        aria-hidden="true"
        className={className}
      />
    );
  }

  return <Globe size={size} aria-hidden="true" className={className} />;
};

export default SocialLinkIcon;
