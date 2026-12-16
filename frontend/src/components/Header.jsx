import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import './Header.css';

const LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'predict', label: 'Predict' },
  { id: 'about', label: 'About' },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('home');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id));
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    LINKS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const go = (e, id) => {
    e.preventDefault();
    setOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className={`hdr ${scrolled ? 'hdr--scrolled' : ''} ${open ? 'hdr--open' : ''}`}>
      <div className="hdr__inner">
        <a href="#home" className="hdr__logo" onClick={(e) => go(e, 'home')} aria-label="HousePrice AI home">
          <svg width="34" height="34" viewBox="0 0 40 40" aria-hidden="true">
            <defs>
              <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#38d5ff" />
                <stop offset="1" stopColor="#7c3aed" />
              </linearGradient>
            </defs>
            <path d="M20 3 4 17v18a2 2 0 0 0 2 2h28a2 2 0 0 0 2-2V17z" fill="none" stroke="url(#lg)" strokeWidth="2.6" strokeLinejoin="round" />
            <rect x="13" y="20" width="5" height="5" rx="1" fill="url(#lg)" />
            <rect x="22" y="20" width="5" height="5" rx="1" fill="url(#lg)" />
            <rect x="17" y="28" width="6" height="9" rx="1" fill="url(#lg)" opacity=".7" />
          </svg>
          <span className="hdr__brand">
            HousePrice<b> AI</b>
          </span>
        </a>

        <nav className={`hdr__nav ${open ? 'is-open' : ''}`} aria-label="Primary">
          {LINKS.map(({ id, label }) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={(e) => go(e, id)}
              className={`hdr__link ${active === id ? 'is-active' : ''}`}
            >
              {label}
            </a>
          ))}
          <a href="#predict" onClick={(e) => go(e, 'predict')} className="hdr__cta">
            Get Estimate
          </a>
        </nav>

        <button
          className="hdr__toggle"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>
    </header>
  );
}