import {
  AlertCircle, ArrowLeft, ArrowRight, ArrowUpRight, Baby, Bookmark, BookmarkCheck,
  Bot, Brain, Briefcase, Building2, Bus, CalendarDays, Check, CheckCircle2,
  ChevronRight, Clock, Cog, Coins, Compass, ExternalLink, EyeOff, FlaskConical,
  Flag, Gavel, GraduationCap, HeartHandshake, Inbox, Info, Languages, Leaf,
  LoaderCircle, LogOut, MapPin, Megaphone, Menu, Microscope, Palette, PartyPopper,
  Pencil, Quote, Rocket, Route, Scale, School, Search, SlidersHorizontal,
  Smartphone, Sparkles, Sprout, Star, Stethoscope, Sun, Target, Telescope,
  Terminal, TrendingUp, Trophy, UserRoundSearch, Users, Wallet, X,
} from "lucide-react";

// Explicit registry rather than a dynamic lookup on the whole library — this is
// what keeps the icons tree-shakeable. Data files reference these keys as
// strings (`icon: "Cog"`), so the content layer stays free of JSX.
const REGISTRY = {
  AlertCircle, ArrowLeft, ArrowRight, ArrowUpRight, Baby, Bookmark, BookmarkCheck,
  Bot, Brain, Briefcase, Building2, Bus, CalendarDays, Check, CheckCircle2,
  ChevronRight, Clock, Cog, Coins, Compass, ExternalLink, EyeOff, FlaskConical,
  Flag, Gavel, GraduationCap, HeartHandshake, Inbox, Info, Languages, Leaf,
  LoaderCircle, LogOut, MapPin, Megaphone, Menu, Microscope, Palette, PartyPopper,
  Pencil, Quote, Rocket, Route, Scale, School, Search, SlidersHorizontal,
  Smartphone, Sparkles, Sprout, Star, Stethoscope, Sun, Target, Telescope,
  Terminal, TrendingUp, Trophy, UserRoundSearch, Users, Wallet, X,
};

/**
 * Icons are decorative by default — the control or label around them carries the
 * accessible name. Pass `label` only when the icon is the sole content.
 */
function Icon({ name, size = 18, strokeWidth = 1.75, label, className = "", ...rest }) {
  const Glyph = REGISTRY[name];

  if (!Glyph) {
    if (import.meta.env.DEV) console.warn(`[Compass] Unknown icon "${name}"`);
    return null;
  }

  return (
    <Glyph
      size={size}
      strokeWidth={strokeWidth}
      className={className}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? "img" : undefined}
      focusable="false"
      {...rest}
    />
  );
}

export default Icon;
