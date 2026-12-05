import React, { useState, useEffect } from "react";
import {
  Cross,
  User,
  Users,
  Menu,
  X,
  ArrowRight,
  Pill,
  FlaskConical,
  CalendarDays,
  BedDouble,
  ShieldCheck,
  Package,
  BarChart3,
  MapPin,
  Phone,
  Mail,
} from "lucide-react";
import "./Home.css";
import LoginModal from "./LoginModal";
import doctorImg from "../../assets/Doctor.png";
import nurseImg from "../../assets/Nurse.png";
import receptionistImg from "../../assets/Receptionist.png";
import pharmacistImg from "../../assets/pharmacist.png";
import labTechnicianImg from "../../assets/labtechnician.png";
import adminImg from "../../assets/admin.png";

const NAV_LINKS = [
  { label: "Home", target: "home" },
  { label: "Roles", target: "roles" },
  { label: "Departments", target: "modules" },
  { label: "About", target: "how-it-works" },
  { label: "Contact", target: "contact" },
];

const STATS = [
  { value: "24,580+", label: "Patients" },
  { value: "350+", label: "Beds" },
  { value: "₹18.5L+", label: "Billing" },
  { value: "12", label: "Departments" },
  { value: "120+", label: "Doctors" },
];

const ROLES = [
  { image: doctorImg, name: "Doctor", desc: "Provide the best care for your patients." },
  { image: nurseImg, name: "Nurse", desc: "Care and support with confidence." },
  { image: receptionistImg, name: "Receptionist", desc: "Welcome and assist patients." },
  { image: pharmacistImg, name: "Pharmacist", desc: "Manage medicines and prescriptions." },
  { image: labTechnicianImg, name: "Lab Technician", desc: "Conduct tests and share results." },
  { image: adminImg, name: "Admin", desc: "Manage hospital operations." },
];

const MODULES = [
  { icon: Users, name: "Patient Registration", desc: "Register and manage patient records." },
  { icon: CalendarDays, name: "Appointments / OPD", desc: "Book and track doctor visits." },
  { icon: BedDouble, name: "IPD & Bed Management", desc: "Admissions, wards and bed status." },
  { icon: Pill, name: "Pharmacy", desc: "Medicines, stock and prescriptions." },
  { icon: FlaskConical, name: "Laboratory", desc: "Test orders and reports." },
  { icon: ShieldCheck, name: "Billing & Insurance", desc: "Invoices, payments and claims." },
  { icon: Package, name: "Inventory", desc: "Track supplies and equipment." },
  { icon: BarChart3, name: "Reports & Analytics", desc: "Real-time insights and dashboards." },
];

const STEPS = [
  { title: "Register", desc: "Create your hospital account." },
  { title: "Manage", desc: "Handle patients and resources." },
  { title: "Track", desc: "Monitor progress in real time." },
  { title: "Grow", desc: "Improve care and efficiency." },
];

function Logo({ light = false }) {
  return (
    <div className={`cc-logo ${light ? "cc-logo-light" : ""}`}>
      <span className="cc-logo-mark">
        <Cross size={20} strokeWidth={2.5} />
      </span>
      <span className="cc-logo-text">
        CareCure
        <br />
        Hospital
      </span>
    </div>
  );
}

function Home() {
  const [menuOpen, setMenuOpen] = useState(false);

  const [active, setActive] = useState("home");

  // Highlight the nav link of the section currently in view
  useEffect(() => {
    const onScroll = () => {
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      let current = "home";
      // The last section whose top has passed mid-screen wins (page order matters)
      ["roles", "modules", "how-it-works"].forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight / 2) current = id;
      });
      setActive(atBottom ? "contact" : current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu when the window grows to desktop width
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > 900) setMenuOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const scrollBehavior = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

  const scrollToSection = (id) => {
    if (id === "home") {
      window.scrollTo({ top: 0, behavior: scrollBehavior() });
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
    }
    setMenuOpen(false);
  };

  // The login form is always visible, so Login buttons scroll to it and focus the email field
  const handleLogin = () => {
    setMenuOpen(false);
    const email = document.getElementById("lm-email");
    // On phones the form sits below the headline, so scroll to the field itself
    email?.scrollIntoView({ behavior: scrollBehavior(), block: "center" });
    email?.focus({ preventScroll: true });
  };

  return (
    <div className="cc-home">
      {/* 1. NAVBAR */}
      <header className="cc-nav" id="home">
        <div className="cc-nav-inner">
          <button
            type="button"
            className="cc-logo-btn"
            onClick={() => scrollToSection("home")}
            aria-label="CareCure Hospital home"
          >
            <Logo />
          </button>

          <nav className={`cc-nav-links ${menuOpen ? "open" : ""}`}>
            {NAV_LINKS.map((link) => (
              <button
                type="button"
                key={link.label}
                className="cc-nav-link"
                aria-current={active === link.target ? "true" : undefined}
                onClick={() => scrollToSection(link.target)}
              >
                {link.label}
              </button>
            ))}
          </nav>

          <div className="cc-nav-actions">
            <button
              type="button"
              className="cc-hamburger"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={26} /> : <Menu size={26} />}
            </button>
          </div>
        </div>
      </header>

      {/* 2. HERO */}
      <section className="cc-hero">
        <div className="cc-hero-inner">
        <div className="cc-hero-content">
          <h1>
            Smarter care,
            <br />
            <span className="cc-accent">simpler</span> hospital
            <br />
            management
          </h1>
          <p>Advanced solutions for modern hospitals.</p>
          <div className="cc-hero-buttons">
            <button
              type="button"
              className="cc-btn cc-btn-outline"
              onClick={() => scrollToSection("roles")}
            >
              Learn More <ArrowRight size={16} />
            </button>
          </div>
        </div>

        <LoginModal />
        </div>
      </section>

      {/* 3. STATISTICS */}
      <section className="cc-stats" aria-label="Hospital statistics">
        <div className="cc-stats-inner">
          {STATS.map((s) => (
            <div className="cc-stat" key={s.label}>
              <strong>{s.value}</strong>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 4. ROLES */}
      <section className="cc-section cc-roles" id="roles">
        <div className="cc-container">
          <h2 className="cc-title">
            Built for the way <span className="cc-green">hospitals</span> actually work
          </h2>
          <div className="cc-roles-grid">
            {ROLES.map(({ image, name, desc }) => (
              <article className="cc-role-card" key={name}>
                <img className="cc-role-avatar" src={image} alt={`${name} at CareCure Hospital`} loading="lazy" />
                <h3>{name}</h3>
                <p>{desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. ERP MODULES */}
      <section className="cc-section cc-modules" id="modules">
        <div className="cc-container">
          <h2 className="cc-title">
            Everything your hospital needs, in <span className="cc-green">one place</span>
          </h2>
          <div className="cc-modules-grid">
            {MODULES.map(({ icon: Icon, name, desc }) => (
              <article className="cc-module-card" key={name}>
                <span className="cc-icon-circle cc-icon-circle-lg">
                  <Icon size={24} />
                </span>
                <div className="cc-module-text">
                  <h3>{name}</h3>
                  <p>{desc}</p>
                </div>
              </article>
            ))}
          </div>

          {/* 6. HOW IT WORKS */}
          <div className="cc-how" id="how-it-works">
            <h2 className="cc-title cc-title-sm">How It Works</h2>
            <div className="cc-steps">
              {STEPS.map((step, i) => (
                <React.Fragment key={step.title}>
                  <div className="cc-step">
                    <span className="cc-step-num">{i + 1}</span>
                    <div className="cc-step-text">
                      <strong>{step.title}</strong>
                      <span>{step.desc}</span>
                    </div>
                  </div>
                  {i < STEPS.length - 1 && <span className="cc-step-line" aria-hidden="true" />}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. CTA BANNER */}
      <section className="cc-cta">
        <div className="cc-cta-inner">
          <Users size={44} className="cc-cta-icon" />
          <span className="cc-cta-divider" aria-hidden="true" />
          <h2>Doctors and staff, sign in to your workspace</h2>
          <button type="button" className="cc-btn cc-btn-primary cc-btn-lg" onClick={handleLogin}>
            <User size={18} /> Login
          </button>
        </div>
      </section>

      {/* 8. FOOTER */}
      <footer className="cc-footer" id="contact">
        <div className="cc-footer-inner">
          <div className="cc-footer-brand">
            <Logo light />
          </div>

          <div className="cc-footer-item">
            <MapPin size={22} />
            <span>
              123 Health Park, Medical City,
              <br />
              Pune - 411001
            </span>
          </div>

          <div className="cc-footer-item">
            <Phone size={22} />
            <a href="tel:+919876543210">+91 98765 43210</a>
          </div>

          <div className="cc-footer-item">
            <Mail size={22} />
            <a href="mailto:info@carecurehospital.com">info@carecurehospital.com</a>
          </div>

          <div className="cc-footer-links">
            <a href="#privacy" onClick={(e) => e.preventDefault()}>Privacy Policy</a>
            <a href="#terms" onClick={(e) => e.preventDefault()}>Terms of Service</a>
            <a href="#support" onClick={(e) => e.preventDefault()}>Support</a>
          </div>
        </div>
        <p className="cc-copyright">
          © {new Date().getFullYear()} CareCure Hospital. All rights reserved.
        </p>
      </footer>

    </div>
  );
}

export default Home;