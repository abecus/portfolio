import React, { useEffect, useRef, useState } from "react";
import { FaGithub, FaLinkedinIn, FaMediumM } from "react-icons/fa";

const EMAIL = "abdulsalamone@gmail.com";

const SOCIAL_LINKS = [
  {
    href: "https://github.com/abecus",
    label: "GitHub",
    icon: <FaGithub size={30} />,
  },
  {
    href: "https://www.linkedin.com/in/abdulsalamone/",
    label: "LinkedIn",
    icon: <FaLinkedinIn size={30} />,
  },
  {
    href: "https://medium.com/@sleepingFish",
    label: "Medium",
    icon: <FaMediumM size={30} />,
  },
];

export default function footer() {
  const footerRef = useRef(null);
  const fixedRef = useRef(null);
  const footerSocialRef = useRef(null);
  // The fixed social icons are always rendered solid. Visibility across
  // sections is handled purely by stacking (z-index) in CSS: .work and
  // .blogs paint above the icons and occlude them with their opaque
  // background, while .home and .projects paint below. Here we only
  // handle the footer: when it comes into view, the fixed icons slide
  // into the footer icon row and dock there.
  const [footerInView, setFooterInView] = useState(false);
  const rafRef = useRef(0);

  useEffect(() => {
    const el = footerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      footerSocialRef.current?.classList.add("social-icons--docked");
      if (fixedRef.current) fixedRef.current.style.display = "none";
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setFooterInView(entry.isIntersecting),
      { threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const fixed = fixedRef.current;
    const row = footerSocialRef.current;
    if (!fixed || !row) return;

    const dock = () => {
      // Instant hide, no fade: the icons switch to the footer row only
      // once the tracking loop has brought them within 6px of it.
      fixed.style.opacity = "0";
      fixed.style.visibility = "hidden";
      fixed.style.pointerEvents = "none";
      row.classList.add("social-icons--docked");
    };
    const undock = () => {
      cancelAnimationFrame(rafRef.current);
      fixed.style.transform = "none";
      fixed.style.opacity = "";
      fixed.style.visibility = "";
      fixed.style.pointerEvents = "";
      row.classList.remove("social-icons--docked");
    };

    if (!footerInView) {
      undock();
      return () => cancelAnimationFrame(rafRef.current);
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      dock();
      return;
    }

    // Track the footer icon row frame by frame and slide the fixed nav
    // toward it. Dock only once the icons have actually arrived (within
    // 6px) or the row is well inside the viewport, so the icons never
    // disappear before the footer row is visible.
    const tick = () => {
      const to = row.getBoundingClientRect();
      const from = fixed.getBoundingClientRect();
      // Resting position with CSS right: 1rem, bottom: 1rem
      const baseLeft = window.innerWidth - 16 - fixed.offsetWidth;
      const baseTop = window.innerHeight - 16 - fixed.offsetHeight;
      fixed.style.transform = `translate(${to.left - baseLeft}px, ${
        to.top - baseTop
      }px)`;
      const arrived =
        Math.abs(from.left - to.left) < 6 && Math.abs(from.top - to.top) < 6;
      if (arrived || to.top <= window.innerHeight - 40) {
        dock();
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [footerInView]);

  return (
    <>
      <nav ref={fixedRef} className="social-icons social-icons--fixed" aria-label="Social profiles">
        {SOCIAL_LINKS.map(({ href, label, icon }) => (
          <a
            key={label}
            target="_blank"
            rel="noreferrer"
            className="link footer-link"
            href={href}
            aria-label={label}
          >
            {icon}
          </a>
        ))}
      </nav>
      <footer ref={footerRef} className="site-footer">
        <div className="site-footer__brand">
          <p className="site-footer__name">Abdul Salam</p>
          <p className="site-footer__email">
            <a
              href={`mailto:${EMAIL}?subject=${encodeURIComponent(
                "Hello from portfolio."
              )}&body=${encodeURIComponent(
                "Hi Abdul,\n\nThis message is coming from your portfolio website.\n\n"
              )}`}
            >
              {EMAIL}
            </a>
          </p>
          <p className="site-footer__role">
            Engineering Physics · Delhi Technological University
          </p>
        </div>
        <nav ref={footerSocialRef} className="social-icons" aria-label="Social profiles">
          {SOCIAL_LINKS.map(({ href, label, icon }) => (
            <a
              key={label}
              target="_blank"
              rel="noreferrer"
              className="link footer-link"
              href={href}
              aria-label={label}
            >
              {icon}
            </a>
          ))}
        </nav>
        <p className="site-footer__copyright">
          &copy; {new Date().getFullYear()} Abdul Salam. All rights reserved.
        </p>
        <a className="site-footer__top" href="#home">
          Back to top &uarr;
        </a>
      </footer>
    </>
  );
}
