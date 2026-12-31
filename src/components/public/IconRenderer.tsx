import {
  Layers,
  Target,
  Maximize2,
  Headphones,
  Award,
  ShieldCheck,
  Gauge,
  HardHat,
  MessageSquare,
  CheckCircle2,
  Cpu,
  SlidersHorizontal,
  Compass,
  Package,
  Wrench,
  Sparkles,
  Zap,
  Globe,
  Clock,
  Lock,
  type LucideIcon,
} from 'lucide-react';

const ICON_MAP: Record<string, LucideIcon> = {
  Layers,
  Target,
  Maximize2,
  Headphones,
  Award,
  ShieldCheck,
  Gauge,
  HardHat,
  MessageSquare,
  CheckCircle2,
  Cpu,
  SlidersHorizontal,
  Compass,
  Package,
  Wrench,
  Sparkles,
  Zap,
  Globe,
  Clock,
  Lock,
};

interface IconRendererProps {
  name?: string;
  className?: string;
  strokeWidth?: number;
}

export function IconRenderer({
  name = 'Layers',
  className = 'h-5 w-5',
  strokeWidth = 1.5,
}: IconRendererProps) {
  const Icon = ICON_MAP[name] || Layers;
  return <Icon className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
}
