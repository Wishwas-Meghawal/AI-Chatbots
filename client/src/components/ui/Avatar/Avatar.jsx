import { forwardRef, useState } from "react";
import { cn } from "@/lib/cn";
import { getInitials } from "@/lib/format";
import { BOT_TONE_CLASSES } from "@/lib/constants";

const sizes = {
  xs: "size-6 text-[10px]",
  sm: "size-8 text-xs",
  md: "size-10 text-sm",
  lg: "size-12 text-base",
  xl: "size-14 text-lg",
};

const statusColors = {
  online: "bg-success",
  busy: "bg-warning",
  offline: "bg-fg-subtle",
};

/**
 * Avatar with image-error fallback to user initials, optional bot tone, and presence status dot.
 * @param {{ src?: string, name?: string, size?: "xs"|"sm"|"md"|"lg"|"xl", status?: "online"|"busy"|"offline", tone?: string, icon?: import("react").ReactNode, className?: string }} props
 */
export const Avatar = forwardRef(function Avatar(
  { src, name = "", size = "md", status, tone, icon, className, ...rest },
  ref
) {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = Boolean(src) && !imgFailed;
  const botTone = tone && BOT_TONE_CLASSES[tone];

  return (
    <div
      ref={ref}
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center rounded-lg border font-medium select-none",
        botTone
          ? `${botTone.bgSoft} ${botTone.text} ${botTone.border}`
          : "bg-surface-2 text-fg border-border",
        sizes[size],
        className
      )}
      {...rest}
    >
      {showImage ? (
        <img
          src={src}
          alt={name || "Avatar"}
          onError={() => setImgFailed(true)}
          className="size-full rounded-[inherit] object-cover"
          loading="lazy"
        />
      ) : icon ? (
        <span className="inline-flex items-center justify-center [&_svg]:size-[55%]" aria-hidden="true">
          {icon}
        </span>
      ) : (
        <span aria-hidden="true">{getInitials(name)}</span>
      )}

      {name && !showImage && <span className="sr-only">{name}</span>}

      {status && (
        <span
          aria-label={`Status: ${status}`}
          className={cn(
            "absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full ring-2 ring-bg",
            statusColors[status] || statusColors.offline
          )}
        />
      )}
    </div>
  );
});

export default Avatar;
