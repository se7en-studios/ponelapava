"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ShoppingBag, Search, Heart } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useFavorites } from "@/context/FavoritesContext";
import { cn } from "@/lib/utils";
import { InstagramIcon } from "@/components/ui/icons";
import { NAV_LINKS, UTILITY_LINKS } from "@/lib/nav";
import { INSTAGRAM_URL, INSTAGRAM_HANDLE } from "@/lib/site";
import { whatsappChatUrl } from "@/lib/whatsapp";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import { BrandCircle, BrandWordmark } from "@/components/ui/BrandMark";
import TopAnnouncementBar from "@/components/layout/TopAnnouncementBar";
import StoreSearchModal from "@/components/layout/StoreSearchModal";

export default function Navbar() {
  const pathname = usePathname();
  const settings = useSiteSettings();
  const hasHero = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  // El hero nuevo es claro (papel kraft): los colores del header son siempre
  // los "oscuros"; solo el fondo pasa de transparente a papel al scrollear.
  const atTop = hasHero && !scrolled;
  const isScrolled = true;
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const { itemCount, toggleDrawer } = useCart();
  const { favoriteIds, toggleDrawer: toggleFavoritesDrawer } = useFavorites();

  useEffect(() => {
    if (!hasHero) return;
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [hasHero]);

  // Logo del hero en celular: arriba de todo se ve grande sobre el kraft de
  // la foto y, al scrollear, se achica y sube hasta su lugar en el header.
  // Se anima el span interno; el <Link> no se transforma, así su caja sirve
  // de referencia para medir el lugar final.
  const logoSlotRef = useRef<HTMLAnchorElement>(null);
  const logoRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const slot = logoSlotRef.current;
    const logo = logoRef.current;
    if (!hasHero || !slot || !logo) return;
    const mobile = window.matchMedia("(max-width: 1023px)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const BIG = 132; // px del logo grande
    const RANGE = 170; // px de scroll que tarda en llegar al header
    let frame = 0;
    const apply = () => {
      frame = 0;
      if (!mobile.matches || reduce.matches) {
        logo.style.transform = "none";
        return;
      }
      const header = slot.closest("header");
      const r = slot.getBoundingClientRect();
      const headerBottom = header ? header.getBoundingClientRect().bottom : r.bottom;
      const p = Math.min(1, Math.max(0, window.scrollY / RANGE));
      const k = 1 - (1 - p) ** 3; // ease-out
      const dx = (22 - r.left) * (1 - k);
      const dy = (headerBottom + 26 - r.top) * (1 - k);
      const scale = 1 + (BIG / r.width - 1) * (1 - k);
      const rot = -6 * (1 - k);
      logo.style.transform = `translate(${dx}px, ${dy}px) scale(${scale}) rotate(${rot}deg)`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(apply);
    };
    apply();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    mobile.addEventListener("change", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      mobile.removeEventListener("change", onScroll);
      logo.style.transform = "";
    };
  }, [hasHero]);

  useEffect(() => {
    document.body.style.overflow = isMobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        (e.key === "k" && (e.metaKey || e.ctrlKey)) ||
        (e.key === "/" &&
          !(
            e.target instanceof HTMLInputElement ||
            e.target instanceof HTMLTextAreaElement ||
            (e.target instanceof HTMLElement && e.target.isContentEditable)
          ))
      ) {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <>
      <StoreSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
          atTop
            ? "header-top text-pava-ink"
            : "paper-cream border-b-2 border-pava-ink/15 text-pava-ink shadow-[0_6px_0_-3px_rgba(31,58,43,0.12)]",
        )}
      >
        <TopAnnouncementBar />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 transition-all duration-300">
          <div
            className={cn(
              "flex items-center justify-between transition-all duration-300",
              atTop ? "h-16 lg:h-22" : "h-16 lg:h-[4.25rem]",
            )}
          >
            {/* Logo */}
            <Link
              ref={logoSlotRef}
              href="/"
              className="group flex items-center gap-2.5 shrink-0"
              aria-label="Poné La Pava — Inicio"
            >
              <span
                ref={logoRef}
                className={cn(
                  "block shrink-0 origin-top-left will-change-transform lg:hidden",
                  hasHero && "hero-logo-start",
                )}
              >
                <BrandCircle
                  size={44}
                  className="drop-shadow-[2px_3px_0_rgba(31,58,43,0.25)] transition-transform duration-300 group-hover:-rotate-6"
                />
              </span>
              <BrandWordmark className="hidden text-[17px] text-pava-ink lg:flex" />
            </Link>

            {/* Desktop Navigation Links */}
            <nav
              className="hidden lg:flex items-center gap-5 xl:gap-7"
              role="navigation"
              aria-label="Navegación principal"
            >
              {NAV_LINKS.map(({ href, label, badge }) => (
                <Link
                  key={label}
                  href={href}
                  className={cn(
                    "font-display group relative inline-flex items-center gap-1.5 whitespace-nowrap text-[18px] uppercase tracking-[0.04em] transition-[color,transform] duration-200 py-1 hover:-rotate-2",
                    isScrolled
                      ? "text-pava-ink hover:text-pava-leaf"
                      : "text-pava-ink hover:text-pava-leaf",
                  )}
                >
                  <span>{label}</span>
                  {badge && (
                    <span className="rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30 px-1.5 py-0.2 text-[9px] font-bold tracking-tight">
                      {badge}
                    </span>
                  )}
                </Link>
              ))}
            </nav>

            {/* Right Actions */}
            <div className="flex items-center gap-1.5 sm:gap-2.5">
              {/* Search Trigger — Desktop */}
              <button
                onClick={() => setIsSearchOpen(true)}
                className={cn(
                  "hidden lg:flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-200 border cursor-pointer",
                  isScrolled
                    ? "bg-pava-brown/5 border-pava-brown/12 text-pava-brown/75 hover:bg-pava-brown/10 hover:text-pava-green"
                    : "bg-white/10 border-white/25 text-pava-cream hover:bg-white/20 hover:text-white backdrop-blur-sm shadow-sm",
                )}
                aria-label="Buscar productos (Ctrl+K)"
              >
                <Search size={13} className="shrink-0 opacity-85" />
                <span>Buscar</span>
                <kbd
                  className={cn(
                    "text-[10px] font-mono px-1.5 py-0.5 rounded border text-inherit",
                    isScrolled
                      ? "bg-pava-brown/10 border-pava-brown/15 opacity-75"
                      : "bg-white/15 border-white/25 text-white opacity-95",
                  )}
                >
                  ⌘K
                </kbd>
              </button>

              {/* Search Trigger — Mobile */}
              <button
                onClick={() => setIsSearchOpen(true)}
                className={cn(
                  "tap-44 flex h-9 w-9 items-center justify-center rounded-full transition-colors duration-200 lg:hidden",
                  isScrolled
                    ? "text-pava-brown/75 hover:text-pava-green hover:bg-pava-brown/5"
                    : "text-pava-cream/90 hover:text-white hover:bg-white/10",
                )}
                aria-label="Buscar productos"
              >
                <Search size={18} strokeWidth={2} />
              </button>

              {/* Favorites Drawer Trigger */}
              <button
                onClick={toggleFavoritesDrawer}
                className={cn(
                  "tap-44 flex h-9 w-9 items-center justify-center rounded-full transition-colors duration-200",
                  isScrolled
                    ? "text-pava-brown/75 hover:text-pava-terracotta hover:bg-pava-brown/5"
                    : "text-pava-cream/90 hover:text-white hover:bg-white/10",
                )}
                aria-label={`Favoritos, ${favoriteIds.size} guardados`}
                title="Mis Favoritos"
              >
                <Heart
                  size={18}
                  strokeWidth={1.8}
                  className={
                    favoriteIds.size > 0
                      ? "fill-pava-terracotta text-pava-terracotta"
                      : ""
                  }
                />
                {favoriteIds.size > 0 && (
                  <span className="absolute 0 top-0.5 right-0.5 flex h-4 w-4 items-center justify-center bg-pava-terracotta text-white text-[9px] font-bold rounded-full animate-scale-in">
                    {favoriteIds.size > 9 ? "9+" : favoriteIds.size}
                  </span>
                )}
              </button>

              {/* Cart Drawer Trigger */}
              <button
                onClick={toggleDrawer}
                className={cn(
                  "tap-44 flex h-9 w-9 items-center justify-center rounded-full transition-colors duration-200",
                  isScrolled
                    ? "text-pava-brown/75 hover:text-pava-green hover:bg-pava-brown/5"
                    : "text-pava-cream/90 hover:text-white hover:bg-white/10",
                )}
                aria-label={`Carrito de compras, ${itemCount} productos`}
              >
                <ShoppingBag size={18} strokeWidth={1.8} />
                {itemCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 flex h-4 w-4 items-center justify-center bg-pava-green text-white text-[9px] font-bold rounded-full">
                    {itemCount > 9 ? "9+" : itemCount}
                  </span>
                )}
              </button>

              {/* Instagram link */}
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  "hidden xl:flex items-center justify-center h-9 w-9 rounded-full transition-colors duration-200",
                  isScrolled
                    ? "text-pava-brown/60 hover:text-pava-brown hover:bg-pava-brown/5"
                    : "text-pava-cream/70 hover:text-white hover:bg-white/10",
                )}
                aria-label="Instagram de Poné La Pava"
              >
                <InstagramIcon size={16} />
              </a>

              {/* Hamburger Button — Mobile */}
              <button
                onClick={() => setIsMobileOpen(!isMobileOpen)}
                className={cn(
                  "tap-44 flex h-9 w-9 items-center justify-center rounded-full transition-colors duration-200 lg:hidden",
                  isScrolled
                    ? "text-pava-brown/80 hover:text-pava-green hover:bg-pava-brown/5"
                    : "text-pava-cream/90 hover:text-white hover:bg-white/10",
                )}
                aria-label={isMobileOpen ? "Cerrar menú" : "Abrir menú"}
                aria-expanded={isMobileOpen}
              >
                {isMobileOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      <div
        className={cn(
          "fixed inset-0 z-50 lg:hidden transition-all duration-350",
          isMobileOpen ? "opacity-100 visible" : "opacity-0 invisible pointer-events-none",
        )}
      >
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          onClick={() => setIsMobileOpen(false)}
        />

        {/* Slide Panel */}
        <div
          className={cn(
            "absolute top-0 right-0 flex h-full w-[85vw] max-w-[22rem] flex-col bg-pava-cream shadow-2xl transition-transform duration-350",
            isMobileOpen ? "translate-x-0" : "translate-x-full",
          )}
        >
          {/* Panel Header */}
          <div className="flex items-center justify-between border-b border-pava-brown/8 px-6 py-5">
            <div className="flex items-center gap-2.5">
              <BrandCircle size={40} className="shrink-0" />
              <BrandWordmark className="text-[14px] text-pava-ink" />
            </div>
            <button
              onClick={() => setIsMobileOpen(false)}
              className="tap-44 flex h-8 w-8 items-center justify-center rounded-full text-pava-brown/60 hover:text-pava-green hover:bg-pava-brown/5 transition-colors"
              aria-label="Cerrar menú"
            >
              <X size={18} />
            </button>
          </div>

          {/* Quick Search */}
          <div className="px-5 pt-4">
            <button
              onClick={() => {
                setIsMobileOpen(false);
                setIsSearchOpen(true);
              }}
              className="w-full min-h-11 flex items-center justify-between px-3.5 py-2.5 rounded-control bg-pava-cream-dark border border-pava-brown/10 text-pava-brown/70 text-xs font-medium hover:text-pava-green transition-all"
            >
              <span className="flex items-center gap-2">
                <Search size={15} className="text-pava-green" />
                <span>Buscar mates, yerbas, termos...</span>
              </span>
              <span className="text-[9px] font-semibold uppercase px-1.5 py-0.5 bg-pava-brown/5 rounded text-pava-brown/50">
                ⌘K
              </span>
            </button>
          </div>

          {/* Category Navigation */}
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-1">
            <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-pava-brown-mid/50 px-2 block mb-2">
              Comprar por Categoría
            </span>
            {NAV_LINKS.map(({ href, label, badge }) => (
              <Link
                key={label}
                href={href}
                onClick={() => setIsMobileOpen(false)}
                className="flex min-h-11 items-center justify-between px-3 py-2.5 rounded-control text-sm font-semibold text-pava-brown hover:bg-pava-green/10 hover:text-pava-green transition-all"
              >
                <span>{label}</span>
                {badge ? (
                  <span className="rounded-full bg-emerald-500/15 text-emerald-700 border border-emerald-500/20 px-2 py-0.5 text-[10px] font-bold">
                    {badge}
                  </span>
                ) : (
                  <span className="text-pava-brown/30 text-xs">→</span>
                )}
              </Link>
            ))}

            <div className="pt-4 mt-4 border-t border-pava-brown/8 space-y-1">
              <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-pava-brown-mid/50 px-2 block mb-2">
                Información &amp; Ayuda
              </span>
              {UTILITY_LINKS.map(({ href, label }) => (
                <Link
                  key={label}
                  href={href}
                  onClick={() => setIsMobileOpen(false)}
                  className="flex min-h-11 items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-pava-brown-mid/80 hover:text-pava-green transition-colors"
                >
                  <span>{label}</span>
                  <span className="text-pava-brown/30 text-xs">→</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Drawer Footer Actions */}
          <div className="p-5 border-t border-pava-brown/8 flex flex-col gap-2.5 bg-pava-cream-dark/50">
            <Link
              href="/catalogo"
              onClick={() => setIsMobileOpen(false)}
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-control bg-pava-green py-3 text-xs font-bold uppercase tracking-wider text-pava-cream shadow-sm hover:bg-pava-green-light transition-colors"
            >
              <ShoppingBag size={15} />
              <span>Ver Catálogo Completo</span>
            </Link>
            <a
              href={whatsappChatUrl(settings.whatsappNumber)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-control border border-whatsapp/30 bg-whatsapp/10 py-2.5 text-xs font-bold text-whatsapp hover:bg-whatsapp hover:text-white transition-colors"
            >
              Escribinos por WhatsApp
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
