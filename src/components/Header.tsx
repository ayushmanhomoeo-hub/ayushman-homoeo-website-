import { useState } from "react";
import { Phone, MessageSquare, Clock, MapPin, Menu, X, Heart } from "lucide-react";
import { CLINIC_INFO } from "../data";
import Logo from "./Logo";

interface HeaderProps {
  onNavigate: (sectionId: string) => void;
  activeSection: string;
}

export default function Header({ onNavigate, activeSection }: HeaderProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { id: "home", label: "Home" },
    { id: "doctors", label: "Our Doctors" },
    { id: "specialties", label: "Specialties" },
    { id: "ai-assistant", label: "Ayush AI Helper" },
    { id: "appointments", label: "Appointments" },
    { id: "education", label: "Homeopathy Guide" },
  ];

  const handleNavClick = (id: string) => {
    onNavigate(id);
    setIsMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-white/90 backdrop-blur-md border-b border-slate-100 shadow-sm transition-all duration-300">
      {/* Top micro bar for info */}
      <div className="w-full bg-brand-900 text-brand-50/90 py-1.5 px-4 text-xs font-mono">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2">
          <div className="flex items-center gap-4 flex-wrap justify-center">
            <span className="flex items-center gap-1.5 leading-none">
              <MapPin size={13} className="text-gold-400" />
              Shamshabad, Hyderabad
            </span>
            <span className="hidden md:inline text-brand-300">|</span>
            <span className="flex items-center gap-1.5 leading-none">
              <Clock size={13} className="text-gold-400" />
              Store Timings: {CLINIC_INFO.timings}
            </span>
            <span className="hidden md:inline text-brand-300">|</span>
            <a href="https://www.ayushmanhomoeopathy.com" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-gold-300 hover:text-white transition-colors">
              🌐 www.ayushmanhomoeopathy.com
            </a>
          </div>
          <div className="flex items-center gap-4 flex-wrap justify-center">
            <span className="flex items-center gap-1 bg-brand-800/80 px-2 py-0.5 rounded text-gold-300 text-[10px] tracking-wider uppercase font-sans font-bold">
              Sunday Open
            </span>
            <a href={`tel:${CLINIC_INFO.contact.phone}`} className="flex items-center gap-1 hover:text-white transition-colors">
              <Phone size={13} className="text-brand-300" />
              {CLINIC_INFO.contact.phone}
            </a>
          </div>
        </div>
      </div>

      {/* Main navigation header */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-3 flex justify-between items-center">
        {/* Logo and Brand */}
        <div 
          onClick={() => handleNavClick("home")}
          className="flex items-center gap-3 cursor-pointer group"
          id="brand-logo-container"
        >
          {/* Official Leaf Emblem Logo */}
          <Logo size={46} className="group-hover:scale-105 transition-transform duration-300" />
          <div>
            <h1 className="text-sm sm:text-lg font-heading font-bold text-brand-950 leading-tight tracking-tight">
              AYUSH MAN
            </h1>
            <p className="text-[10px] sm:text-xs font-sans tracking-widest text-brand-600 uppercase font-bold leading-none">
              Clinic & Store
            </p>
          </div>
        </div>

        {/* Desktop Nav Items */}
        <nav className="hidden lg:flex items-center gap-1 bg-slate-50 border border-slate-100/80 p-1 rounded-full">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`px-4 py-2 text-xs font-semibold rounded-full transition-all duration-300 ${
                activeSection === item.id
                  ? "bg-brand-600 text-white shadow-sm shadow-brand-600/10"
                  : "text-slate-600 hover:text-brand-700 hover:bg-white"
              }`}
              id={`nav-link-${item.id}`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Actions buttons */}
        <div className="hidden lg:flex items-center gap-3">
          <a
            href={`https://wa.me/${CLINIC_INFO.contact.rawWhatsapp}?text=Hello,%20I%20want%20to%20query%20about%20your%20homeopathy%20services.`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 rounded-lg hover:bg-emerald-100 border border-emerald-100 transition-colors"
            id="header-wa-btn"
          >
            <MessageSquare size={14} className="fill-emerald-700/10" />
            WhatsApp
          </a>
          <button
            onClick={() => handleNavClick("appointments")}
            className="glow-btn flex items-center gap-1.5 px-4.5 py-2 text-xs font-semibold text-white bg-brand-700 rounded-lg shadow-sm hover:bg-brand-800"
            id="header-book-btn"
          >
            <Heart size={14} className="fill-white/10" />
            Book Consult
          </button>
        </div>

        {/* Mobile menu trigger */}
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors border border-slate-100"
          aria-label="Toggle menu"
          id="mobile-menu-trigger"
        >
          {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Menu Panel */}
      {isMobileMenuOpen && (
        <div className="lg:hidden w-full bg-white border-b border-slate-100 shadow-inner py-4 px-6 fixed top-[115px] left-0 right-0 z-40 max-h-[calc(100vh-120px)] overflow-y-auto">
          <div className="flex flex-col gap-2.5">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full py-2.5 px-4 text-left text-sm font-semibold rounded-lg transition-colors ${
                  activeSection === item.id
                    ? "bg-brand-50 text-brand-900 border-l-4 border-brand-600"
                    : "text-slate-600 hover:bg-slate-50 hover:text-brand-700"
                }`}
              >
                {item.label}
              </button>
            ))}
            <hr className="my-2 border-slate-100" />
            <div className="grid grid-cols-2 gap-3 pt-1">
              <a
                href={`tel:${CLINIC_INFO.contact.phone}`}
                className="flex items-center justify-center gap-1.5 py-3 text-center text-xs font-semibold text-brand-800 bg-brand-50 rounded-lg"
              >
                <Phone size={14} />
                Call Us
              </a>
              <a
                href={`https://wa.me/${CLINIC_INFO.contact.rawWhatsapp}?text=Hello,%20I%20want%20to%20book%20an%20appointment.`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 py-3 text-center text-xs font-semibold text-emerald-800 bg-emerald-50 rounded-lg"
              >
                <MessageSquare size={14} />
                WhatsApp
              </a>
            </div>
            <button
              onClick={() => handleNavClick("appointments")}
              className="w-full mt-1.5 py-3 text-center text-xs font-bold text-white bg-brand-700 rounded-lg shadow-md shadow-brand-700/10"
            >
              Book Consultation Now
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
