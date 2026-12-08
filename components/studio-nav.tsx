"use client";

import { ChevronDown, Menu, Search, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { navLinks, additionalLinks, studioLinks } from "../lib/navigation";

export function StudioNav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const more = useRef<HTMLDetailsElement>(null);

  function close() {
    setOpen(false);
    if (more.current) more.current.open = false;
  }

  function active(href: string) {
    return path === href || path.startsWith(href + "/");
  }

  return <>
    <button type="button" className="mobile-toggle icon-button" aria-expanded={open}
      aria-controls="studio-nav" aria-label={open ? "Закрыть меню" : "Открыть меню"}
      onClick={() => open ? close() : setOpen(true)}>
      {open ? <X size={23} /> : <Menu size={23} />}
    </button>
    <nav id="studio-nav" aria-label="Основная навигация" className={open ? "nav is-open" : "nav"}
      onKeyDown={(event) => { if (event.key === "Escape") close(); }}>
      {navLinks.map(([href, label]) => <a key={href} href={href} onClick={close} aria-current={active(href) ? "page" : undefined}>{label}</a>)}
      <details className="nav-more" ref={more}>
        <summary>Ещё <ChevronDown size={14} /></summary>
        <div className="nav-popover">
          {additionalLinks.map(([href, label]) => <a key={href} href={href} onClick={close}
            aria-current={active(href) ? "page" : undefined}>{label}</a>)}
        </div>
      </details>
      <a className="nav-search" href={studioLinks.search} onClick={close} aria-label="Поиск по сайту">
        <Search size={19} /><span>Поиск по сайту</span>
      </a>
    </nav>
  </>;
}
