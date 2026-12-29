import { HandHeart, Gift, Mail, Image, MapPin, Package, IdCard, Landmark, GitBranch, Crown, FileText, BookUser, type LucideIcon } from "lucide-react";
import { Lotus } from "@/components/lotus-icon";

const ICONS: Record<string, LucideIcon> = { HandHeart, Gift, Mail, Image, MapPin, Package, IdCard, Landmark, GitBranch, Crown, BookUser, Lotus: Lotus as unknown as LucideIcon };
export function ArchiveIcon({ name, className, size }: { name: string; className?: string; size?: number }) { const I = ICONS[name] || FileText; return <I className={className} size={size} />; }
