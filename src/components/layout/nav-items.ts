import type { IconType } from "react-icons";
import { PiHouse, PiUserCircle, PiPlusSquare, PiMagnifyingGlass } from "react-icons/pi";

export type NavItem = { href: string; label: string; icon: IconType };

/** Itens do menu. Para criar uma tela nova, adicione a rota aqui. */
export const NAV_ITEMS: NavItem[] = [
  { href: "/feed", label: "Feed", icon: PiHouse },
  { href: "/perfil?buscar=1", label: "Buscar perfil", icon: PiMagnifyingGlass },
  { href: "/feed?criar=1", label: "Criar publicação", icon: PiPlusSquare },
  { href: "/perfil", label: "Meu perfil", icon: PiUserCircle },
];

export function isActivePath(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}
