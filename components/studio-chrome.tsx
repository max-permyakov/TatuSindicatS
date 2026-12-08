import { studioLinks, additionalLinks, navLinks } from "../lib/navigation";
import { StudioNav } from "./studio-nav";

function Brand() {
  return <a href="/" className="brand" aria-label="Синдикат — на главную">
    <span className="brand-mark" aria-hidden="true"><img src="/media/logo.webp" alt="" width="46" height="44" /></span>
    <span><strong>СИНДИКАТ</strong><small>ТАТУ-СТУДИЯ</small></span>
  </a>;
}

export function StudioHeader() {
  return <>
    <a className="skip-link" href="#main">К содержанию</a>
    <header className="header" id="top">
      <div className="container header-inner">
        <Brand />
        <StudioNav />
        <a className="button button-outline header-book" href={studioLinks.booking}>Записаться</a>
      </div>
    </header>
  </>;
}

export function StudioFooter() {
  return <footer className="footer">
    <div className="container footer-directory">
      <div><Brand /><p>Красноярск · с 2011 года</p></div>
      <nav aria-label="Разделы сайта" className="footer-links">
        {[...navLinks, ...additionalLinks].map(([href, label]) => <a key={href} href={href}>{label}</a>)}
      </nav>
    </div>
    <div className="container footer-inner">
      <span>Тату-студия «Синдикат»</span>
      <a href={studioLinks.privacy}>Обработка персональных данных</a>
    </div>
  </footer>;
}
