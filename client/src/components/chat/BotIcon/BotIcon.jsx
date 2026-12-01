import { Bot, Code2, Dumbbell, Feather, HeartPulse } from "lucide-react";
import { getBotMeta } from "@/lib/constants";

const ICONS = {
  Dumbbell,
  Code2,
  HeartPulse,
  Feather,
  Bot,
};

export function BotIcon({ slug = "", className = "size-5", strokeWidth = 1.5 }) {
  const meta = getBotMeta(slug);
  const Icon = ICONS[meta.iconName] || Bot;
  return <Icon className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
}

export default BotIcon;
