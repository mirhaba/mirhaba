// One icon set for the whole app (Lucide). No emoji anywhere in the UI.
import {
  Baby,
  Banknote,
  Bus,
  CalendarClock,
  CloudSun,
  CarTaxiFront,
  Hammer,
  Hand,
  Handshake,
  Hotel,
  House,
  Landmark,
  MessageCircle,
  Package,
  PartyPopper,
  Scissors,
  Shirt,
  Smartphone,
  School,
  ShoppingBasket,
  Siren,
  Stethoscope,
  Utensils,
  Wrench,
  type LucideIcon,
} from "lucide-react";

export const categoryIcons: Record<string, LucideIcon> = {
  hand: Hand,
  package: Package,
  house: House,
  hammer: Hammer,
  stethoscope: Stethoscope,
  banknote: Banknote,
  landmark: Landmark,
  school: School,
  basket: ShoppingBasket,
  taxi: CarTaxiFront,
  siren: Siren,
  utensils: Utensils,
  handshake: Handshake,
  clock: CalendarClock,
  bus: Bus,
  phone: Smartphone,
  wrench: Wrench,
  scissors: Scissors,
  shirt: Shirt,
  party: PartyPopper,
  baby: Baby,
  weather: CloudSun,
  hotel: Hotel,
};

export function CategoryIcon({ name, className }: { name: string; className?: string }) {
  const Icon = categoryIcons[name] ?? MessageCircle;
  return <Icon aria-hidden="true" className={className} strokeWidth={2} />;
}
