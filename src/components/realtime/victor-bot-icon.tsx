import React from "react";

export interface VictorBotIconProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  size?: number | string;
  className?: string;
}

/**
 * VictorBotIcon
 * Official VictorBot avatar used in the chat bubble, panel header and messages.
 */
export const VictorBotIcon: React.FC<VictorBotIconProps> = ({
  size = 16,
  className = "",
  alt = "",
  ...props
}) => {
  return (
    <img
      src="/assets/victor-bot-icon.png"
      width={size}
      height={size}
      alt={alt}
      aria-hidden={alt ? undefined : true}
      className={`inline-block shrink-0 object-contain ${className}`.trim()}
      {...props}
    />
  );
};

export default VictorBotIcon;
