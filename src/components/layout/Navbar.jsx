import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import useScrollSpy from '../../hooks/useScrollSpy';
import { APP_INSTALL_URL } from '../../constants/siteLinks';

const navItems = [
  { label: 'Portfolios', href: '#global-portfolios' },
  { label: 'Why Us', href: '#why-us' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'About', href: '#about' },
  { label: 'Contact Us', href: '/contact' },
];

const SPY_IDS = ['why-us', 'global-portfolios', 'how-it-works', 'about'];
const NO_SPY_IDS = [];

const AUTH_URL = APP_INSTALL_URL;

export default function Navbar() {
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const progressRef = useRef(null);
  const spyId = useScrollSpy(pathname === '/' ? SPY_IDS : NO_SPY_IDS);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 8);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${progress})`;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    const closeOnWideScreen = () => {
      if (window.innerWidth >= 1280) setMenuOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('resize', closeOnWideScreen);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('resize', closeOnWideScreen);
    };
  }, [menuOpen]);

  const linkFor = (item) => item.href.startsWith('#')
    ? pathname === '/' ? item.href : `/${item.href}`
    : item.href;
  const linkClass = (active) => `relative whitespace-nowrap py-2 text-[14px] transition-colors hover:text-navy 2xl:text-[15px] after:absolute after:inset-x-0 after:-bottom-2 after:h-0.5 after:origin-left after:rounded-full after:transition-transform after:duration-300 after:ease-out ${active ? 'font-semibold text-navy after:scale-x-100 after:bg-blue' : 'font-medium text-[#475775] after:scale-x-0 after:bg-[#9BB2ED] hover:after:scale-x-100'}`;
  const isActive = (item) => {
    if (item.label === 'Contact Us') return pathname === '/contact';
    if (pathname !== '/') return false;
    return item.href === `#${spyId}`;
  };

  return (
    <header className={`sticky top-0 z-50 border-b border-transparent bg-white/90 backdrop-blur-[12px] transition-[border-color,box-shadow] duration-200 ${scrolled ? 'border-[#DCE5F1] shadow-[0_4px_20px_rgba(10,27,61,0.06)]' : ''}`}>
      <nav className="mx-auto flex h-[79px] w-[calc(100%-32px)] max-w-[1280px] items-center justify-between gap-2 sm:w-[calc(100%-48px)] xl:gap-6">
        <BrandLogo className="justify-self-start" />
        <div className="hidden min-w-0 items-center justify-center gap-5 whitespace-nowrap xl:mx-auto xl:flex 2xl:gap-8">
          {navItems.map((item) => {
            const active = isActive(item);
            const href = linkFor(item);
            return <Link key={item.label} to={href} aria-current={active ? 'true' : undefined} className={linkClass(active)}>{item.label}</Link>;
          })}
        </div>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3 xl:gap-2">
          <a href={AUTH_URL} target="_blank" rel="noopener noreferrer" className="hidden h-10 items-center justify-center rounded-xl border border-[#D6E1F0] px-3 text-[13px] font-semibold text-navy transition-colors hover:border-[#AFC2E3] hover:bg-[#F7F9FD] xl:inline-flex 2xl:px-4 2xl:text-[14px]">Log in</a>
          <a href={AUTH_URL} target="_blank" rel="noopener noreferrer" className="primary-button hidden h-10 items-center justify-center rounded-xl bg-blue px-3 text-[13px] font-semibold text-white shadow-[0_3px_8px_rgba(33,80,232,0.18)] xl:inline-flex 2xl:px-4 2xl:text-[14px]">Sign up</a>
          <button
            type="button"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue xl:hidden"
          >
            {menuOpen ? <X aria-hidden="true" size={22} /> : <Menu aria-hidden="true" size={22} />}
          </button>
        </div>
      </nav>
      <div
        ref={progressRef}
        aria-hidden="true"
        className={`scroll-progress pointer-events-none absolute bottom-[-1px] left-0 h-[2px] w-full origin-left bg-gradient-to-r from-gold via-gold-light to-blue transition-opacity duration-200 ${scrolled ? 'opacity-100' : 'opacity-0'}`}
        style={{ transform: 'scaleX(0)' }}
      />
      {menuOpen && (
        <div className="mobile-menu absolute inset-x-0 top-full min-h-[calc(100dvh-79px)] overflow-y-auto overscroll-contain border-b border-[#DCE5F1] bg-white px-6 pb-5 pt-2 shadow-[0_12px_24px_rgba(10,27,61,0.08)] xl:hidden">
          <div className="mx-auto flex max-w-[1280px] flex-col">
            {navItems.map((item, index) => {
              const active = isActive(item);
              const href = linkFor(item);
              return (
                <Link
                  key={item.label}
                  to={href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={active ? 'true' : undefined}
                  style={{ '--menu-delay': `${index * 45}ms` }}
                  className={`menu-item-in ${linkClass(active)} border-b border-[#EEF2F8] py-3`}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="menu-item-in mt-5 grid grid-cols-2 gap-3" style={{ '--menu-delay': '240ms' }}>
              <a href={AUTH_URL} target="_blank" rel="noopener noreferrer" onClick={() => setMenuOpen(false)} className="inline-flex h-11 items-center justify-center rounded-xl border border-[#D6E1F0] px-4 text-[14px] font-semibold text-navy transition-colors hover:border-[#AFC2E3] hover:bg-[#F7F9FD]">Log in</a>
              <a href={AUTH_URL} target="_blank" rel="noopener noreferrer" onClick={() => setMenuOpen(false)} className="primary-button inline-flex h-11 items-center justify-center rounded-xl bg-blue px-4 text-[14px] font-semibold text-white shadow-[0_3px_8px_rgba(33,80,232,0.18)]">Sign up</a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
