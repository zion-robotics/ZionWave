import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { ButtonLink } from "../components/ui/Button";
import { SkipLink, Wordmark } from "../components/AppShell";
import { Hero } from "../components/landing/Hero";
import { Workflow } from "../components/landing/Workflow";
import { Faq, Features, FinalCta, PrivacyBand } from "../components/landing/Sections";
import { useScrolled } from "../components/landing/motion";

function LandingHeader() {
  const scrolled = useScrolled();
  return (
    <header
      className={`sticky top-0 z-30 h-16 transition-[background-color,border-color,color] duration-300 ${
        scrolled ? "border-b border-line bg-paper text-ink" : "border-b border-transparent bg-transparent text-on-band"
      }`}
    >
      <div className="wrap flex h-full items-center justify-between gap-4">
        <Link to="/" className="inline-flex min-h-[44px] items-center text-inherit no-underline" aria-label="ZionWave home">
          <Wordmark className={scrolled ? "" : "text-on-band"} />
        </Link>
        <nav aria-label="Page" className="flex items-center gap-2 md:gap-6">
          <a href="#workflow" className="hidden min-h-[44px] items-center text-sm font-semibold text-inherit no-underline opacity-80 transition-opacity hover:opacity-100 md:inline-flex">
            How it works
          </a>
          <a href="#faq-title" className="hidden min-h-[44px] items-center text-sm font-semibold text-inherit no-underline opacity-80 transition-opacity hover:opacity-100 md:inline-flex">
            Questions
          </a>
          <ButtonLink
            to="/dashboard"
            variant={scrolled ? "secondary" : "ghost"}
            icon={<ArrowRight size={18} aria-hidden="true" />}
            className={`flex-row-reverse ${scrolled ? "" : "hero-ghost"}`}
          >
            Open app
          </ButtonLink>
        </nav>
      </div>
    </header>
  );
}

export default function Landing() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SkipLink />
      <LandingHeader />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <Hero />
        <Workflow />
        <Features />
        <PrivacyBand />
        <Faq />
        <FinalCta />
      </main>
      <footer className="border-t border-line">
        <div className="wrap flex flex-wrap items-center justify-between gap-3 py-8 text-sm text-soft">
          <Wordmark className="text-base text-ink" />
          <p>Version 0.1.0. Built to run in your browser.</p>
        </div>
      </footer>
    </div>
  );
}
