import {
  Apple,
  Bed,
  Bike,
  BookOpen,
  Brain,
  Coffee,
  Code,
  Droplet,
  Dumbbell,
  Footprints,
  GlassWater,
  Heart,
  Languages,
  Leaf,
  Moon,
  Music,
  PenTool,
  Salad,
  Smile,
  Sparkles,
  Star,
  Sun,
  Target,
  Zap,
  type LucideIcon,
} from "lucide-react";

/** Curated, static set of habit icons (keyed by name; safe to persist). */
export const HABIT_ICONS: Record<string, LucideIcon> = {
  dumbbell: Dumbbell,
  bookopen: BookOpen,
  droplet: Droplet,
  glasswater: GlassWater,
  moon: Moon,
  sun: Sun,
  heart: Heart,
  brain: Brain,
  footprints: Footprints,
  bike: Bike,
  apple: Apple,
  salad: Salad,
  coffee: Coffee,
  code: Code,
  music: Music,
  pentool: PenTool,
  languages: Languages,
  leaf: Leaf,
  smile: Smile,
  sparkles: Sparkles,
  star: Star,
  zap: Zap,
  bed: Bed,
  target: Target,
};

export const HABIT_ICON_NAMES = Object.keys(HABIT_ICONS);

export const DEFAULT_ICON = "target";

/** Resolve an icon name to its component, falling back to the default. */
export function resolveIcon(name?: string): LucideIcon {
  return (name && HABIT_ICONS[name]) || HABIT_ICONS[DEFAULT_ICON];
}
