import { MapPin, Phone, MessageSquare, Mail, Shield, CheckCircle } from "lucide-react";
import { CLINIC_INFO } from "../data";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="w-full bg-brand-700 text-brand-100 border-t border-brand-800/20" id="main-footer">
      {/* Top Banner section */}
      <div className="bg-brand-800 py-3.5 px-6 leading-relaxed">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-3 text-xs md:text-sm text-brand-50 text-center font-medium">
          <span className="flex items-center gap-1.5 justify-center flex-wrap">
            <span className="text-brand-300">🌿</span> Natural Healing • Personalized Care • Trusted Treatment • No Side Effects
          </span>
          <div className="flex items-center gap-4 text-brand-200">
            <span>Call: {CLINIC_INFO.contact.phone}</span>
            <span className="opacity-40">|</span>
            <span>Timings: {CLINIC_INFO.timings}</span>
          </div>
        </div>
      </div>

      {/* Main Footer Links & Info */}
      <div className="max-w-7xl mx-auto p-8 md:p-12 grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12">
        {/* Col 1: Bio */}
        <div className="col-span-1 md:col-span-4 flex flex-col gap-4">
          <div className="flex items-center gap-2.5">
            <Logo size={42} className="bg-white rounded-full p-0.5" />
            <div>
              <h4 className="text-base font-bold font-heading text-white tracking-wide leading-tight uppercase">
                AYUSH MAN
              </h4>
              <p className="text-[10px] uppercase tracking-wider text-brand-200 font-semibold font-mono leading-none">
                Homoeopathy Clinic & Store
              </p>
            </div>
          </div>
          <p className="text-xs text-brand-300/90 leading-relaxed font-sans mt-1">
            {CLINIC_INFO.mission}
          </p>
          <div className="flex flex-col gap-2 mt-2">
            <div className="flex items-center gap-2.5 text-xs text-white bg-brand-800/40 p-2.5 rounded-lg border border-brand-600/20">
              <span className="text-gold-300">✔</span>
              <span>Personalized Classical Treatment</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-white bg-brand-800/40 p-2.5 rounded-lg border border-brand-600/20">
              <span className="text-gold-300">✔</span>
              <span>100% Safe Natural Healing</span>
            </div>
          </div>
        </div>

        {/* Col 2: Location */}
        <div className="col-span-1 md:col-span-4 flex gap-3.5">
          <div className="h-10 w-10 flex-shrink-0 bg-brand-800 rounded-full flex items-center justify-center text-sm shadow-sm" aria-hidden="true">
            📍
          </div>
          <div>
            <h5 className="text-[10px] md:text-xs uppercase font-bold tracking-widest text-brand-300 mb-2">
              Our Location
            </h5>
            <p className="text-xs text-white leading-relaxed font-sans mb-3">
              {CLINIC_INFO.address}
            </p>
            <div className="text-[11px] text-brand-300 bg-brand-800/30 p-2 rounded border border-brand-600/10 inline-block">
              📍 Landmark: Near Bus Stand Colony / Jr Residency
            </div>
          </div>
        </div>

        {/* Col 3: Contact */}
        <div className="col-span-1 md:col-span-4 flex gap-3.5">
          <div className="h-10 w-10 flex-shrink-0 bg-brand-800 rounded-full flex items-center justify-center text-sm shadow-sm" aria-hidden="true">
            💬
          </div>
          <div className="flex flex-col w-full">
            <h5 className="text-[10px] md:text-xs uppercase font-bold tracking-widest text-brand-300 mb-2">
              Get In Touch
            </h5>
            <div className="flex flex-col gap-2">
              <a 
                href={`tel:${CLINIC_INFO.contact.phone}`} 
                className="text-xs text-white hover:text-gold-300 flex items-center gap-2 font-mono transition-colors"
              >
                <Phone size={13} className="text-brand-300" />
                Call: {CLINIC_INFO.contact.phone}
              </a>
              <a 
                href={`https://wa.me/${CLINIC_INFO.contact.rawWhatsapp}?text=Hi,%20I%20want%20to%20query%20about%20your%20homeopathy%20services.`} 
                target="_blank" 
                rel="noreferrer" 
                className="text-xs text-white hover:text-gold-300 flex items-center gap-2 font-mono transition-colors"
              >
                <MessageSquare size={13} className="text-emerald-300" />
                WhatsApp: {CLINIC_INFO.contact.whatsapp}
              </a>
              <a 
                href={`mailto:${CLINIC_INFO.contact.email}`} 
                className="text-xs text-white hover:text-gold-300 flex items-center gap-2 font-mono transition-colors"
              >
                <Mail size={13} className="text-brand-300" />
                Email: {CLINIC_INFO.contact.email}
              </a>
              <a 
                href="https://www.ayushmanhomoeopathy.com" 
                target="_blank" 
                rel="noreferrer" 
                className="text-xs text-brand-200 hover:text-gold-300 flex items-center gap-2 font-semibold transition-colors mt-0.5"
              >
                <span>🌐</span> Website: www.ayushmanhomoeopathy.com
              </a>
            </div>

            {CLINIC_INFO.contact.pharmacists && (
              <div className="mt-3 pt-3 border-t border-brand-600/10 flex flex-col gap-1">
                <span className="text-[10px] font-sans text-brand-300/80 block leading-tight tracking-wider uppercase">
                  💊 Store Pharmacists:
                </span>
                <div className="flex flex-col gap-1 text-[11px] font-mono text-white/90">
                  {CLINIC_INFO.contact.pharmacists.map((p, idx) => (
                    <a
                      key={p.raw}
                      href={`tel:${p.phone}`}
                      className="hover:text-gold-300 flex items-center gap-1 transition-colors"
                    >
                      🧪 {p.name}: {p.phone}
                    </a>
                  ))}
                </div>
              </div>
            )}
            
            <div className="mt-3 pt-3 border-t border-brand-600/10">
              <span className="text-[10px] font-sans text-brand-300/70 block leading-tight">
                CONSULTATION HOURS:
              </span>
              <span className="text-xs text-gold-300 font-semibold block mt-1 leading-tight">
                {CLINIC_INFO.consultationTimings}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Copyright Disclaimer and Fine-print */}
      <div className="bg-brand-800/60 py-5 px-6 border-t border-brand-800/40 text-center">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4 text-[11px] text-brand-300/80">
          <span className="text-left font-sans">
            © {new Date().getFullYear()} Ayush Man Homoeopathy Clinic & Store. All rights reserved. | <a href="https://www.ayushmanhomoeopathy.com" className="hover:underline font-semibold text-white">www.ayushmanhomoeopathy.com</a>
          </span>
          <span className="text-right italic font-serif text-white/90">
            Safe • Natural • Effective Care
          </span>
          <span className="text-xs text-brand-400">
            Certified Homoeopathic Medicines Dispensed
          </span>
        </div>
      </div>
    </footer>
  );
}
