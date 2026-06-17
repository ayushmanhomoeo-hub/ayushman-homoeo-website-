import { useState, useEffect, useRef } from "react";
import { 
  Wind, Sparkles, TrendingUp, Activity, ShieldCheck, HeartHandshake, Users, 
  Phone, MessageSquare, Mail, Clock, MapPin, Calendar, User, Search, 
  ChevronRight, BrainCircuit, Heart, Plus, Minus, Send, CheckCircle2, AlertCircle,
  FileText, Upload, HelpCircle, UserCheck, Star, Trash2, X
} from "lucide-react";
import React from "react";

import Header from "./components/Header";
import Footer from "./components/Footer";
import Logo from "./components/Logo";
import { CLINIC_INFO, DOCTORS, SPECIALTIES, TESTIMONIALS, HEALTH_SNIPPETS, WHY_CHOOSE_US } from "./data";
import { Doctor, Specialty, AppointmentRequest, ChatMessage } from "./types";
// @ts-ignore
import clinicPosterImg from "./assets/images/clinic_poster_1781690057204.jpg";

export default function App() {
  const [activeSection, setActiveSection] = useState<string>("home");
  const [activeHeroTab, setActiveHeroTab] = useState<"promises" | "poster">("promises");
  const [isPosterLightboxOpen, setIsPosterLightboxOpen] = useState(false);

  // Appointment states
  const [appointments, setAppointments] = useState<AppointmentRequest[]>(() => {
    const saved = localStorage.getItem("ayushman_appointments");
    return saved ? JSON.parse(saved) : [];
  });
  const [newApName, setNewApName] = useState("");
  const [newApAge, setNewApAge] = useState<number | "">("");
  const [newApGender, setNewApGender] = useState("Female");
  const [newApPhone, setNewApPhone] = useState("");
  const [newApWhatsapp, setNewApWhatsapp] = useState("");
  const [newApEmail, setNewApEmail] = useState("");
  const [newApDoctor, setNewApDoctor] = useState(DOCTORS[0].id);
  const [newApSpecialty, setNewApSpecialty] = useState(SPECIALTIES[0].id);
  const [newApDate, setNewApDate] = useState("");
  const [newApSlot, setNewApSlot] = useState("morning");
  const [newApSymptoms, setNewApSymptoms] = useState("");
  const [isSubmitSuccess, setIsSubmitSuccess] = useState(false);
  const [bookingError, setBookingError] = useState("");

  // Search Specialties
  const [specialtySearchQuery, setSpecialtySearchQuery] = useState("");
  const [selectedSpecialtyId, setSelectedSpecialtyId] = useState<string | null>(null);

  // Homeopathy Guide article state
  const [expandedSnippetId, setExpandedSnippetId] = useState<string | null>("snippet-1");

  // Chat Assistant states
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    const welcomeText = `Hello! Welcome to Ayush Man Homoeopathy. 🌿 I am Ayush AI, your personal health companion. 

How can I help you today? You can ask me about:
- Choosing the right doctor for your condition
- How safe constitutional homeopathy handles allergies, migraine, or hair loss
- Consultation timings and booking assistance

Feel free to ask a health question or click one of the quick suggestions below!`;
    return [
      {
        id: "welcome-id",
        role: "assistant",
        content: welcomeText,
        createdAt: new Date().toISOString()
      }
    ];
  });
  const [chatInput, setChatInput] = useState("");
  const [isAiLoading, setIsAiLoading] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Store Prescription Upload / Medicine Inquiry States
  const [storeMedName, setStoreMedName] = useState("");
  const [medPrescriptionText, setMedPrescriptionText] = useState("");
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [storeStatusMessage, setStoreStatusMessage] = useState("");

  useEffect(() => {
    localStorage.setItem("ayushman_appointments", JSON.stringify(appointments));
  }, [appointments]);

  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages, isAiLoading]);

  // Handle appointment form submit
  const handleBookAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    setBookingError("");

    if (!newApName.trim()) {
      setBookingError("Please enter the patient's full name.");
      return;
    }
    if (!newApPhone.trim() || newApPhone.length < 10) {
      setBookingError("Please provide a valid 10-digit mobile number.");
      return;
    }
    if (!newApDate) {
      setBookingError("Please select a preferred appointment date.");
      return;
    }

    const newAppointment: AppointmentRequest = {
      id: "booking-" + Date.now(),
      name: newApName,
      age: Number(newApAge) || 30,
      gender: newApGender,
      phone: newApPhone,
      whatsapp: newApWhatsapp || newApPhone, // Defaults to phone
      email: newApEmail || CLINIC_INFO.contact.email,
      doctorId: newApDoctor,
      specialtyId: newApSpecialty,
      preferredDate: newApDate,
      timeSlot: newApSlot,
      symptoms: newApSymptoms,
      createdAt: new Date().toLocaleDateString()
    };

    setAppointments([newAppointment, ...appointments]);
    setIsSubmitSuccess(true);
    setBookingError("");

    // Reset inputs
    setNewApName("");
    setNewApAge("");
    setNewApPhone("");
    setNewApWhatsapp("");
    setNewApEmail("");
    setNewApSymptoms("");

    // Smooth scroll to success card
    setTimeout(() => {
      document.getElementById("booking-success-message")?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  const handleCancelAppointment = (id: string) => {
    if (confirm("Are you sure you want to cancel this appointment slot request?")) {
      setAppointments(appointments.filter(ap => ap.id !== id));
    }
  };

  // Chat message submit
  const sendChatMessage = async (msgText: string) => {
    if (!msgText.trim()) return;

    const userMessage: ChatMessage = {
      id: "msg-" + Date.now(),
      role: "user",
      content: msgText,
      createdAt: new Date().toISOString()
    };

    setChatMessages(prev => [...prev, userMessage]);
    setChatInput("");
    setIsAiLoading(true);

    try {
      const messagesPayload = [...chatMessages, userMessage].map((m) => ({
        role: m.role,
        content: m.content
      }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: messagesPayload })
      });

      if (!res.ok) throw new Error("Server responded with error status");
      const data = await res.json();

      setChatMessages(prev => [...prev, {
        id: "msg-ai-" + Date.now(),
        role: "assistant",
        content: data.text || "I am here to guide you. Feel free to schedule a consultation with our clinicians.",
        createdAt: new Date().toISOString()
      }]);
    } catch (err) {
      console.error(err);
      setChatMessages(prev => [...prev, {
        id: "msg-ai-" + Date.now(),
        role: "assistant",
        content: "I'm having a temporary connection issue. Please feel free to call our clinic directly at +91 9347635632, or send us a WhatsApp query for instantaneous customer support. Traditional homeopathic medication holds fantastic natural cures for you!",
        createdAt: new Date().toISOString()
      }]);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setUploadedFileName(file.name);
      setStoreStatusMessage(`Prescription file "${file.name}" uploaded. Click WhatsApp Send below to inquire.`);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setUploadedFileName(file.name);
      setStoreStatusMessage(`Prescription file "${file.name}" uploaded. Click WhatsApp Send below to inquire.`);
    }
  };

  // Submit Medicine/Store Inquiry to WhatsApp
  const handleStoreInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!storeMedName.trim() && !medPrescriptionText.trim() && !uploadedFileName) {
      alert("Please specify the medicine name or upload a prescription copy.");
      return;
    }

    const medInfo = storeMedName ? `Medicine: ${storeMedName}` : "Prescription prescription copy";
    const textQuery = `Hello, Ayush Man Homoeopathy! I want to check the availability of the following homeopathic medicines / prescription:\n- ${medInfo}\n- Notes: ${medPrescriptionText || 'None'}\n- Uploaded file: ${uploadedFileName || 'No file Attachment'}`;
    const encoded = encodeURIComponent(textQuery);
    
    window.open(`https://wa.me/${CLINIC_INFO.contact.rawWhatsapp}?text=${encoded}`, "_blank");
    setStoreStatusMessage("Your medicine availability check request was formatted into WhatsApp! Sending now...");
  };

  const filteredSpecialties = SPECIALTIES.filter(spec => 
    spec.title.toLowerCase().includes(specialtySearchQuery.toLowerCase()) ||
    spec.description.toLowerCase().includes(specialtySearchQuery.toLowerCase()) ||
    spec.symptoms.some(symptom => symptom.toLowerCase().includes(specialtySearchQuery.toLowerCase()))
  );

  const renderIcon = (name: string, className: string = "w-5 h-5") => {
    switch (name) {
      case "Wind": return <Wind className={className} />;
      case "Sparkles": return <Sparkles className={className} />;
      case "TrendingUp": return <TrendingUp className={className} />;
      case "BrainCircuit": return <BrainCircuit className={className} />;
      case "Activity": return <Activity className={className} />;
      case "ShieldCheck": return <ShieldCheck className={className} />;
      case "HeartHandshake": return <HeartHandshake className={className} />;
      case "Users": return <Users className={className} />;
      default: return <Sparkles className={className} />;
    }
  };

  return (
    <div className="min-h-screen text-brand-800 bg-brand-50 flex flex-col font-sans transition-all selection:bg-brand-300/30 selection:text-brand-900" id="main-container">
      {/* Clinic Header Component */}
      <Header onNavigate={setActiveSection} activeSection={activeSection} />

      {/* Main Container Section */}
      <main className="flex-grow w-full">
        
        {/* SECTION 1: HOME SECTION (HERO) */}
        {activeSection === "home" && (
          <div id="home-section" className="animate-fade-in">
            
            {/* Elegant Hero Unit */}
            <section className="relative overflow-hidden bg-gradient-to-b from-[#E9EDC9]/20 via-[#F7F8F2] to-white py-16 md:py-24 px-4 sm:px-6 border-b border-brand-100">
              <div className="absolute top-0 right-0 w-1/2 h-full opacity-[0.05] pointer-events-none" style={{ backgroundImage: "radial-gradient(#5A6D56 1.5px, transparent 1.5px)", backgroundSize: "24px 24px" }} aria-hidden="true" />
              <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                
                {/* Text Content */}
                <div className="lg:col-span-7 flex flex-col gap-6">
                  <div className="inline-flex items-center gap-2 bg-brand-100/70 border border-brand-300 text-brand-700 py-1 px-3.5 rounded-full text-xs font-semibold uppercase tracking-wider self-start">
                    <span className="animate-pulse">🌿</span> Gentle • Safe • Effective Homoeopathy
                  </div>
                  
                  <h2 className="text-4xl sm:text-5xl md:text-6xl font-serif text-brand-700 leading-tight tracking-tight font-medium" style={{ fontFamily: "Georgia, serif" }}>
                    Holistic healing that treats the <span className="italic text-brand-600 font-normal">root cause</span>.
                  </h2>
                  
                  <p className="text-sm sm:text-base md:text-md text-slate-600 leading-relaxed max-w-xl">
                    Welcome to <strong className="text-brand-800">Ayush Man Homoeopathy Clinic & Store</strong>, your trusted destination for natural, safe, and personalized homeopathic healthcare in Shamshabad, Hyderabad. Visit us online at <a href="https://www.ayushmanhomoeopathy.com" className="text-brand-600 hover:text-brand-800 font-semibold underline">www.ayushmanhomoeopathy.com</a>. We provide comprehensive treatment plans focusing on global patient vitality.
                  </p>
                  
                  {/* Strategic Quick Launcher Buttons */}
                  <div className="flex flex-col sm:flex-row gap-3 mt-2">
                    <button 
                      onClick={() => setActiveSection("appointments")}
                      className="glow-btn px-6 py-3 bg-brand-500 hover:bg-brand-600 text-white rounded-xl text-sm font-semibold shadow-md shadow-brand-500/20 text-center flex items-center justify-center gap-2"
                      id="hero-book-btn"
                    >
                      <Calendar size={16} />
                      Book Doctor Consultation
                    </button>
                    <button 
                      onClick={() => setActiveSection("ai-assistant")}
                      className="px-6 py-3 bg-white hover:bg-brand-100 border border-brand-300 text-brand-700 rounded-xl text-sm font-semibold transition-colors text-center flex items-center justify-center gap-2"
                      id="hero-ai-btn"
                    >
                      <Sparkles size={16} className="text-brand-500" />
                      Chat with Ayush AI
                    </button>
                  </div>

                  {/* Contact Snippets */}
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500 mt-2 font-mono">
                    <span className="flex items-center gap-1.5"><MapPin size={13} className="text-brand-400" /> Shamshabad, Hyderabad</span>
                    <span className="flex items-center gap-1.5"><Phone size={13} className="text-brand-400" /> +91 9347635632</span>
                    <span className="flex items-center gap-1.5"><MessageSquare size={13} className="text-emerald-500" /> WhatsApp Support Available</span>
                  </div>
                </div>

                {/* Aesthetic Visual Banner Badge Card with core features from flyover */}
                <div className="lg:col-span-5 relative self-center">
                  <div className="glass-panel p-5 sm:p-7 rounded-3xl border border-brand-300 bg-white/60 relative overflow-hidden shadow-md flex flex-col min-h-[460px] justify-between">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-brand-300/30 rounded-full blur-2xl -z-10" />
                    
                    <div>
                      {/* Segmented Navigation Tab */}
                      <div className="flex bg-brand-100/60 p-1.5 rounded-2xl border border-brand-200/50 mb-4 text-xs font-semibold">
                        <button
                          onClick={() => setActiveHeroTab("promises")}
                          className={`flex-1 py-2.5 px-3 rounded-xl transition-all duration-300 flex items-center justify-center gap-1.5 ${
                            activeHeroTab === "promises"
                              ? "bg-white text-brand-800 shadow-sm"
                              : "text-slate-500 hover:text-brand-700"
                          }`}
                        >
                          🌱 Core Promises
                        </button>
                        <button
                          onClick={() => setActiveHeroTab("poster")}
                          className={`flex-1 py-2.5 px-3 rounded-xl transition-all duration-300 flex items-center justify-center gap-1.5 relative ${
                            activeHeroTab === "poster"
                              ? "bg-white text-brand-800 shadow-sm"
                              : "text-slate-500 hover:text-brand-700"
                          }`}
                        >
                          📋 Official Flyer Poster
                          <span className="absolute -top-1 -right-1 flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-500"></span>
                          </span>
                        </button>
                      </div>

                      {activeHeroTab === "promises" ? (
                        <>
                          <div className="flex items-center gap-3 border-b border-brand-100 pb-3 mb-4">
                            <Logo size={46} className="bg-white rounded-full p-0.5 shadow-sm" />
                            <div>
                              <h3 className="font-heading font-bold text-brand-900 text-sm sm:text-base leading-tight animate-fade-in">
                                Core Treatment Promises
                              </h3>
                              <p className="text-[10px] text-brand-600 font-mono font-bold tracking-wider uppercase leading-none mt-0.5">
                                Ayush Man Homeopathy
                              </p>
                            </div>
                          </div>
                          
                          <div className="flex flex-col gap-3 animate-fade-in">
                            <div className="flex items-start gap-3">
                              <span className="w-5.5 h-5.5 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center text-[10px] font-bold shrink-0">✔</span>
                              <div>
                                <p className="font-semibold text-xs text-brand-800">100% Safe & Natural Medicine</p>
                                <p className="text-[11px] text-slate-500 leading-snug">Pure classical dilution scales with absolutely zero chemical side effects</p>
                              </div>
                            </div>
                            <div className="flex items-start gap-3">
                              <span className="w-5.5 h-5.5 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center text-[10px] font-bold shrink-0">✔</span>
                              <div>
                                <p className="font-semibold text-xs text-brand-800">Treats the Disease Root Cause</p>
                                <p className="text-[11px] text-slate-500 leading-snug">De-sensitizes hypersusceptibility instead of just suppressing symptoms</p>
                              </div>
                            </div>
                            <div className="flex items-start gap-3">
                              <span className="w-5.5 h-5.5 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center text-[10px] font-bold shrink-0">✔</span>
                              <div>
                                <p className="font-semibold text-xs text-brand-800">Affordable Comprehensive Healthcare</p>
                                <p className="text-[11px] text-slate-500 leading-snug">Full analysis, consultation with MD doctors & pharmacy store in one hub</p>
                              </div>
                            </div>
                            <div className="flex items-start gap-3">
                              <span className="w-5.5 h-5.5 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center text-[10px] font-bold shrink-0">✔</span>
                              <div>
                                <p className="font-semibold text-xs text-brand-800">Suitable for All Ages</p>
                                <p className="text-[11px] text-slate-500 leading-snug">Infants, pregnant mothers, and generic senior patients handled securely</p>
                              </div>
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="flex flex-col items-center justify-center animate-fade-in gap-3 pb-1">
                          <div className="relative group overflow-hidden rounded-2xl border-4 border-white shadow-lg bg-white max-w-[260px] mx-auto cursor-pointer" onClick={() => setIsPosterLightboxOpen(true)}>
                            <img 
                              src={clinicPosterImg} 
                              alt="Ayush Man Homoeopathy Official Clinic Poster & Flyer" 
                              className="w-full h-auto object-cover max-h-[220px] rounded-lg group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute inset-0 bg-slate-900/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity duration-300">
                              <span className="px-3 py-1.5 bg-white/95 text-slate-800 text-[10px] rounded-lg font-bold shadow-md flex items-center gap-1 uppercase tracking-wider">
                                🔍 Click to Zoom Poster
                              </span>
                            </div>
                          </div>
                          
                          <div className="text-center">
                            <h4 className="font-heading font-extrabold text-[#F44336] text-xs uppercase tracking-wide">
                              ★ Official clinic advertisement ★
                            </h4>
                            <p className="text-[11px] text-slate-500 mt-1 leading-snug">
                              Curated view of doctors, available treatment programs, pharmacy setup and consult rooms.
                            </p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Quick Call Out block */}
                    <div className="mt-4 p-3 bg-brand-100/50 rounded-xl border border-brand-200 flex items-center justify-between text-xs font-semibold text-brand-800">
                      <span>🏪 Full Pharmacy Attached</span>
                      <button 
                        onClick={() => {
                          setActiveSection("education");
                          setTimeout(() => {
                            document.getElementById("medicine-store-locator")?.scrollIntoView({ behavior: "smooth" });
                          }, 100);
                        }}
                        className="text-brand-600 hover:text-brand-800 underline flex items-center gap-0.5"
                      >
                        Order Meds <ChevronRight size={12} />
                      </button>
                    </div>
                  </div>
                </div>

              </div>
            </section>

            {/* Quick Specialties Teaser */}
            <section className="bg-white py-14 px-4 sm:px-6">
              <div className="max-w-7xl mx-auto">
                <div className="text-center max-w-2xl mx-auto mb-10">
                  <span className="text-xs font-bold tracking-widest text-brand-500 uppercase">Expert Specialization</span>
                  <h3 className="text-2xl sm:text-3xl font-heading font-medium text-brand-900 mt-1">What We Treat Successfully</h3>
                  <p className="text-xs sm:text-sm text-slate-500 mt-2">Homeopathic medicine cures from within by activating the immune structure. Select a specialty to learn symptoms and why classical homeopathy excels.</p>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {SPECIALTIES.slice(0, 4).map((spec) => (
                    <div 
                      key={spec.id}
                      onClick={() => {
                        setSelectedSpecialtyId(spec.id);
                        setActiveSection("specialties");
                      }}
                      className="p-5 bg-brand-50 hover:bg-brand-100/60 rounded-2xl border border-brand-100 hover:border-brand-300 transition-all cursor-pointer group flex flex-col justify-between"
                    >
                      <div>
                        <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-brand-600 shadow-sm mb-3.5 group-hover:scale-110 transition-transform">
                          {renderIcon(spec.iconName, "w-5 h-5")}
                        </div>
                        <h4 className="font-bold text-sm sm:text-base text-brand-900 leading-tight group-hover:text-brand-700 transition-colors">{spec.title}</h4>
                        <p className="text-xs text-slate-500 mt-1.5 line-clamp-2">{spec.description}</p>
                      </div>
                      <span className="text-[11px] text-brand-600 font-semibold mt-3.5 flex items-center gap-0.5">
                        Read symptoms & treatment <ChevronRight size={11} />
                      </span>
                    </div>
                  ))}
                </div>

                <div className="text-center mt-8">
                  <button 
                    onClick={() => setActiveSection("specialties")}
                    className="px-5 py-2.5 bg-brand-50 hover:bg-brand-100 border border-brand-300 text-brand-700 rounded-lg text-xs font-semibold leading-none transition-transform active:scale-95"
                  >
                    View All 8+ Diseases & Skin Clinic Specialties
                  </button>
                </div>
              </div>
            </section>

            {/* Doctors Grid preview */}
            <section className="bg-brand-100/30 py-14 px-4 sm:px-6 border-y border-brand-200/50">
              <div className="max-w-7xl mx-auto">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
                  <div>
                    <span className="text-xs font-bold tracking-widest text-brand-500 uppercase">Shamshabad Expert Clinicians</span>
                    <h3 className="text-2xl sm:text-3xl font-heading font-medium text-brand-900 mt-1">Our Board-Certified Medical Team</h3>
                  </div>
                  <button 
                    onClick={() => setActiveSection("doctors")}
                    className="text-xs text-brand-600 hover:text-brand-800 font-bold underline flex items-center gap-0.5"
                  >
                    Meet all 5 doctors & timings <ChevronRight size={12} />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {DOCTORS.slice(0, 3).map((doc) => (
                    <div key={doc.id} className="bg-white rounded-2xl border border-brand-100 overflow-hidden shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
                      <div className="p-5">
                        <div className="flex items-center gap-3 border-b border-brand-50 pb-3 mb-3">
                          <span className="text-4xl">{doc.avatarUrl}</span>
                          <div>
                            <h4 className="font-bold text-base text-brand-900 leading-tight">{doc.name}</h4>
                            <p className="text-[11px] text-brand-600 font-bold mt-0.5">{doc.qualifications}</p>
                          </div>
                        </div>
                        <p className="text-xs font-semibold text-slate-700 italic">{doc.title}</p>
                        <p className="text-xs text-slate-500 mt-2 line-clamp-3">{doc.bio}</p>
                        
                        <div className="flex flex-wrap gap-1.5 mt-3.5">
                          {doc.specialties.slice(0, 2).map((s, idx) => (
                            <span key={idx} className="bg-brand-100/60 text-brand-700 text-[10px] px-2 py-0.5 rounded font-medium">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="bg-brand-50 px-5 py-3.5 border-t border-brand-100 flex items-center justify-between">
                        <span className="text-xs text-slate-500 font-mono">Slot: {doc.timings.split("&")[0]}</span>
                        <button 
                          onClick={() => {
                            setNewApDoctor(doc.id);
                            setActiveSection("appointments");
                          }}
                          className="bg-brand-600 hover:bg-brand-700 text-white text-[11px] font-bold px-3.5 py-1.5 rounded-md transition-colors"
                        >
                          Book Slot
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Why Choose Us checklist */}
            <section className="bg-white py-14 px-4 sm:px-6">
              <div className="max-w-7xl mx-auto">
                <div className="text-center max-w-2xl mx-auto mb-10">
                  <span className="text-xs font-bold tracking-widest text-brand-500 uppercase">Unique Patient Advocacy</span>
                  <h3 className="text-2xl sm:text-3xl font-heading font-medium text-brand-900 mt-1">Why Choose Ayush Man Homoeopathy?</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {WHY_CHOOSE_US.map((item, idx) => (
                    <div key={idx} className="p-5 rounded-2xl border border-brand-100 bg-[#F7F8F2]/60 hover:bg-[#F7F8F2] transition-colors flex items-start gap-3.5">
                      <div className="w-9 h-9 shrink-0 rounded-lg bg-brand-100 border border-brand-300 flex items-center justify-center text-brand-600 font-bold">
                        {idx + 1}
                      </div>
                      <div>
                        <h4 className="font-bold text-sm sm:text-base text-brand-900 leading-tight">{item.title}</h4>
                        <p className="text-xs text-slate-500 mt-1 leading-relaxed">{item.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Clinic Flyer/Banner Snapshot */}
            <section className="bg-[#E9EDC9]/25 py-14 px-4 sm:px-6 border-t border-brand-200">
              <div className="max-w-5xl mx-auto bg-white rounded-3xl border border-brand-300/60 p-6 md:p-10 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 left-0 w-3 h-full bg-brand-500" />
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  <div className="md:col-span-8">
                    <h4 className="text-xs font-bold uppercase text-brand-600 tracking-wider">🌿 Traditional Healing Spotlights</h4>
                    <h3 className="text-xl sm:text-2xl font-serif text-brand-900 mt-1 leading-snug">"Classical homeopathy strengthens your system's natural immune mechanisms to fight infections."</h3>
                    <p className="text-xs text-slate-500 mt-2">
                       All medications packaged at our Shamshabad pharmacy are meticulously sourced from natural botanicals, minerals, and organic elements under global homeopathic pharmacopeia guidelines. Safe for child growth and senior joint support alike.
                    </p>
                    <div className="flex flex-wrap gap-4 mt-4 text-xs font-medium text-brand-700">
                      <span className="flex items-center gap-1">✔ Safe & Natural</span>
                      <span className="flex items-center gap-1">✔ No Side Effects</span>
                      <span className="flex items-center gap-1">✔ For All Age Groups</span>
                      <span className="flex items-center gap-1">✔ Affordable Prices</span>
                    </div>
                  </div>
                  <div className="md:col-span-4 bg-brand-50 p-4.5 rounded-2xl border border-brand-100 flex flex-col gap-2">
                    <p className="text-[11px] font-mono font-bold text-brand-500">📍 CLINIC INQUIRIES & HELP</p>
                    <p className="text-xs text-slate-700 leading-snug font-semibold">Ready to consult from home or check medicine stock?</p>
                    <a 
                      href={`https://wa.me/${CLINIC_INFO.contact.rawWhatsapp}?text=Hi,%20I%20want%20to%20query%20the%20remedies.`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 text-center py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <MessageSquare size={13} />
                      WhatsApp Chat Link
                    </a>
                  </div>
                </div>
              </div>
            </section>

            {/* Testimonials Quote Cards */}
            <section className="bg-white py-14 px-4 sm:px-6">
              <div className="max-w-7xl mx-auto">
                <div className="text-center max-w-2xl mx-auto mb-10">
                  <span className="text-xs font-bold tracking-widest text-brand-500 uppercase">Patient Relief Reports</span>
                  <h3 className="text-2xl sm:text-3xl font-heading font-medium text-brand-900 mt-1">Verified Treatment Success Stories</h3>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1">Actual feedback from long-term recovered patients of Shamshabad/Hyderabad region.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {TESTIMONIALS.map((test) => (
                    <div key={test.id} className="p-6 bg-[#F7F8F2] rounded-2xl border border-brand-300/30 flex flex-col justify-between shadow-xs">
                      <div>
                        {/* Stars block */}
                        <div className="flex items-center gap-0.5 text-amber-500 mb-2.5">
                          {[...Array(test.stars)].map((_, i) => (
                            <Star key={i} size={13} fill="currentColor" />
                          ))}
                        </div>
                        <p className="text-xs text-slate-600 italic font-mono leading-relaxed">
                          "{test.feedback}"
                        </p>
                      </div>
                      <div className="mt-4 pt-3.5 border-t border-brand-300/20 flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                        <div>
                          <p className="text-xs font-bold text-brand-900">{test.name}, {test.age} yrs</p>
                          <p className="text-[10px] text-slate-400 font-mono mt-0.5">{test.location}</p>
                        </div>
                        <div className="text-right sm:text-right">
                          <span className="bg-brand-100 text-brand-700 text-[10px] px-2 py-0.5 rounded font-bold">
                            Cured: {test.condition}
                          </span>
                          <p className="text-[10px] text-brand-500 mt-1">Consulted: {test.doctorSeen}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Interactive Location Map Section */}
            <section className="bg-brand-100/50 py-16 px-4 sm:px-6 border-t border-brand-200" id="clinic-location-map">
              <div className="max-w-7xl mx-auto">
                <div className="text-center max-w-2xl mx-auto mb-12">
                  <span className="text-xs font-bold tracking-widest text-brand-500 uppercase">Location & Directions</span>
                  <h3 className="text-3xl sm:text-4xl font-serif text-brand-900 mt-1" style={{ fontFamily: "Georgia, serif" }}>
                    Visit Our Clinic & Pharmacy
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 mt-2">
                    Conveniently located in the heart of Shamshabad, Hyderabad. Drop in for a consultation or to pick up your homeopathic medicines.
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                  {/* Left Column: Hand-crafted Details Card in Natural Tones theme */}
                  <div className="lg:col-span-5 bg-white rounded-3xl border border-brand-300 p-6 sm:p-8 flex flex-col justify-between shadow-xs">
                    <div className="flex flex-col gap-6">
                      <div className="flex items-center gap-2 bg-[#E9EDC9]/40 border border-[#CCD5AE] text-[#5A6D56] py-1 px-3.5 rounded-full text-xs font-semibold uppercase tracking-wider self-start">
                        📍 Main Hub Location
                      </div>

                      <div>
                        <h4 className="font-heading font-semibold text-lg text-brand-900 leading-tight">
                          Ayush Man Homoeopathy
                        </h4>
                        <p className="text-xs text-brand-600 font-medium mt-1">
                          Clinic & In-House Store Dispensary
                        </p>
                      </div>

                      {/* Info lines with icons */}
                      <div className="flex flex-col gap-4 text-xs">
                        <div className="flex items-start gap-3.5">
                          <div className="w-8 h-8 rounded-lg bg-brand-50 border border-brand-200 flex items-center justify-center text-brand-500 shrink-0">
                            <MapPin size={16} />
                          </div>
                          <div>
                            <p className="font-bold text-slate-800 font-heading">Address Location</p>
                            <p className="text-slate-500 mt-0.5 leading-relaxed">
                              Jr Residency, Bus Stand Colony, R.B. Nagar,<br />
                              Shamshabad, Hyderabad, Telangana – 501218
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3.5">
                          <div className="w-8 h-8 rounded-lg bg-brand-50 border border-brand-200 flex items-center justify-center text-brand-500 shrink-0">
                            <Clock size={16} />
                          </div>
                          <div>
                            <p className="font-bold text-slate-800 font-heading">Timings & Available Slots</p>
                            <p className="text-slate-500 mt-0.5 leading-relaxed">
                              <strong>Daily:</strong> 10:00 AM – 03:30 PM <span className="text-brand-300 font-mono">|</span> 04:00 PM – 10:00 PM<br />
                              <span className="text-[10px] text-emerald-600 font-bold">● Doctors present at both sessions</span>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3.5">
                          <div className="w-8 h-8 rounded-lg bg-brand-50 border border-brand-200 flex items-center justify-center text-brand-500 shrink-0">
                            <Phone size={16} />
                          </div>
                          <div>
                            <p className="font-bold text-slate-800 font-heading">Contact Details</p>
                            <p className="text-slate-500 mt-0.5 leading-relaxed">
                              Consultation: <strong>+91 9347635632</strong><br />
                              Pharmacy Stock: <strong>+91 9347635635</strong>
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Travel Landmarks & Help pointers */}
                      <div className="bg-brand-50 rounded-2xl border border-brand-200/60 p-4.5 flex flex-col gap-2.5">
                        <span className="text-[10px] font-mono font-bold text-brand-500 uppercase tracking-wider flex items-center gap-1.5">
                          🧭 Neighborhood Landmarks
                        </span>
                        <div className="flex flex-col gap-1.5 text-xs text-slate-600">
                          <p className="flex items-center gap-1.5 leading-none">
                            <span className="text-brand-400">🚌</span>
                            <span><strong>Bus Stop:</strong> 2 mins walk from Shamshabad Bus Stand</span>
                          </p>
                          <p className="flex items-center gap-1.5 leading-none">
                            <span className="text-brand-400">✈️</span>
                            <span><strong>Airport RGIA:</strong> 12 mins drive (approx. 7.5 KM)</span>
                          </p>
                          <p className="flex items-center gap-1.5 leading-none">
                            <span className="text-brand-400">🏢</span>
                            <span>Located at <strong>Jr Residency</strong>, Bus Stand Colony</span>
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Navigation Actions */}
                    <div className="flex flex-col sm:flex-row gap-3 mt-6">
                      <a 
                        href="https://www.google.com/maps/place/HOMOEOPATHY+CLINIC%F0%9F%AA%BA+%26+STORE+%F0%9F%92%8A/@17.2633363,78.3861332,17z/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 py-2.5 px-4 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-md shadow-brand-500/10 transition-colors uppercase tracking-wider"
                      >
                        <MapPin size={13} />
                        Open in Google Maps
                      </a>
                      <button 
                        onClick={() => {
                          const element = document.getElementById("prescription-drop-area") || document.getElementById("medicine-store-locator");
                          element?.scrollIntoView({ behavior: "smooth" });
                        }}
                        className="flex-1 py-2.5 px-4 bg-white hover:bg-brand-100 border border-brand-300 text-brand-700 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors uppercase tracking-wider"
                      >
                        <Clock size={13} />
                        Order Medicine
                      </button>
                    </div>
                  </div>

                  {/* Right Column: Premium Framed Google Maps Iframe */}
                  <div className="lg:col-span-7 rounded-3xl border border-brand-300 p-2 bg-white relative overflow-hidden shadow-xs flex flex-col justify-between">
                    <div className="w-full h-full min-h-[350px] lg:min-h-[450px] rounded-2xl overflow-hidden relative">
                      <iframe 
                        title="Ayush Man Homoeopathy Clinic Shamshabad Location Map"
                        src="https://maps.google.com/maps?q=17.2633363,78.3861332&t=&z=16&ie=UTF8&iwloc=&output=embed"
                        className="absolute inset-0 w-full h-full pointer-events-auto"
                        style={{ border: 0 }}
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                      />
                    </div>
                    
                    {/* Footnote about accessibility */}
                    <div className="p-3 bg-brand-50 border-t border-brand-100 rounded-b-2xl flex items-center justify-between text-[11px] text-slate-500 font-mono">
                      <span>🌏 Live GPS: 17.2633° N, 78.3861° E</span>
                      <span className="text-brand-600 font-semibold flex items-center gap-0.5">
                        Interactive Map • Zoom & Pan Enabled
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

          </div>
        )}

        {/* SECTION 2: SPECIALTIES SECTION */}
        {activeSection === "specialties" && (
          <section id="specialties-section" className="py-12 px-4 sm:px-6 max-w-7xl mx-auto animate-fade-in">
            <div className="text-center max-w-3xl mx-auto mb-12">
              <span className="text-xs font-bold tracking-widest text-brand-500 uppercase">Clinical Focus Area</span>
              <h2 className="text-3xl sm:text-4xl font-heading font-medium text-brand-900 mt-1">Medical Specialty Library</h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-2">
                We design specialized constitutional therapies to heal long-standing chronic diseases without steroid suppression or pill addictions.
              </p>
              
              {/* Core interactive filter */}
              <div className="max-w-md mx-auto mt-6 relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Search size={16} />
                </div>
                <input 
                  type="text"
                  placeholder="Query e.g., 'skin', 'allergy', 'hair fall', 'thyroid'"
                  value={specialtySearchQuery}
                  onChange={(e) => {
                    setSpecialtySearchQuery(e.target.value);
                    setSelectedSpecialtyId(null);
                  }}
                  className="w-full pl-10 pr-4 py-2 text-xs bg-white border border-brand-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-500 focus:border-brand-500"
                />
              </div>
            </div>

            {/* Specialty grid with list of symptoms */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Side grid list */}
              <div className="lg:col-span-5 flex flex-col gap-3">
                <h3 className="text-xs font-bold text-brand-400 uppercase tracking-widest mb-2 flex items-center gap-2 font-mono">
                  <span className="w-6 h-[1px] bg-brand-400"></span> Clinical Specialty Catalog ({filteredSpecialties.length})
                </h3>
                {filteredSpecialties.map((spec) => (
                  <div
                    key={spec.id}
                    onClick={() => setSelectedSpecialtyId(spec.id)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer flex justify-between items-center ${
                      selectedSpecialtyId === spec.id || (!selectedSpecialtyId && spec.id === "allergies-respiratory")
                        ? "bg-brand-500 text-white border-brand-600 shadow-sm"
                        : "bg-white text-brand-900 border-brand-100 hover:border-brand-300 hover:bg-brand-50/40"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`p-2 rounded-lg text-lg ${
                        selectedSpecialtyId === spec.id || (!selectedSpecialtyId && spec.id === "allergies-respiratory")
                          ? "bg-brand-600 text-white"
                          : "bg-brand-50 text-brand-600"
                      }`}>
                        {renderIcon(spec.iconName, "w-4 h-4")}
                      </span>
                      <div>
                        <p className="font-bold text-xs sm:text-sm">{spec.title}</p>
                        <p className={`text-[11px] line-clamp-1 ${
                          selectedSpecialtyId === spec.id || (!selectedSpecialtyId && spec.id === "allergies-respiratory")
                            ? "text-brand-100"
                            : "text-slate-400"
                        }`}>{spec.description}</p>
                      </div>
                    </div>
                    <ChevronRight size={14} />
                  </div>
                ))}
              </div>

              {/* Detail Presentation Card representing selected index */}
              <div className="lg:col-span-7">
                {(() => {
                  const targetId = selectedSpecialtyId || filteredSpecialties[0]?.id || SPECIALTIES[0].id;
                  const item = SPECIALTIES.find(s => s.id === targetId);
                  
                  if (!item) return <div className="text-slate-500 text-xs">No matching specialty found. Please broaden your search criteria.</div>;
                  
                  const matchingDoctor = DOCTORS.find(doc => doc.specialties.includes(item.title)) || DOCTORS[0];

                  return (
                    <div className="bg-white rounded-2xl border border-brand-300 p-6 sm:p-8 shadow-sm flex flex-col gap-6">
                      <div className="border-b border-brand-100 pb-4">
                        <div className="inline-flex items-center gap-1 bg-brand-50 text-brand-700 font-bold px-2.5 py-1 rounded text-[10px] tracking-wide uppercase mb-2">
                          🌱 Treatment Specifics
                        </div>
                        <h3 className="text-xl sm:text-2xl font-serif text-brand-900 leading-tight">
                          {item.title}
                        </h3>
                        <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                          {item.description}
                        </p>
                      </div>

                      {/* Symptoms section */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div className="bg-rose-50/50 p-4 rounded-xl border border-rose-100">
                          <h4 className="text-xs font-bold text-rose-800 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                            ⚠️ Classic Signs & Symptoms:
                          </h4>
                          <ul className="flex flex-col gap-1.5">
                            {item.symptoms.map((s, idx) => (
                              <li key={idx} className="text-xs text-rose-950 flex items-start gap-1.5 leading-snug">
                                <span className="text-rose-600 shrink-0">•</span>
                                <span>{s}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Why Homeopathy excels */}
                        <div className="bg-[#E9EDC9]/20 p-4 rounded-xl border border-[#CCD5AE]/30">
                          <h4 className="text-xs font-bold text-brand-700 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                            🌿 Core Homeopathic Action:
                          </h4>
                          <p className="text-xs text-slate-700 leading-relaxed">
                            {item.whyHomeopathy}
                          </p>
                        </div>
                      </div>

                      {/* Benefits Accordion Box */}
                      <div>
                        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Key Treatment Benefits</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {item.benefits.map((benefit, i) => (
                            <div key={i} className="flex items-center gap-2 bg-brand-50/60 p-2.5 rounded-lg border border-brand-100/50">
                              <span className="text-brand-600 shrink-0 text-xs">✔</span>
                              <span className="text-xs text-brand-950 font-medium">{benefit}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Direct Doctor Referral matched based on profile */}
                      <div className="bg-brand-50 p-4 rounded-xl border border-brand-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mt-2">
                        <div className="flex items-center gap-3">
                          <span className="text-3xl shrink-0">{matchingDoctor.avatarUrl}</span>
                          <div>
                            <span className="text-[10px] text-brand-500 font-bold tracking-wider uppercase">Lead Specialist:</span>
                            <h5 className="font-bold text-sm text-brand-950 leading-tight mt-0.5">{matchingDoctor.name}, {matchingDoctor.qualifications}</h5>
                            <p className="text-xs text-slate-500 leading-none mt-1">{matchingDoctor.title}</p>
                          </div>
                        </div>
                        <button 
                          onClick={() => {
                            setNewApDoctor(matchingDoctor.id);
                            setNewApSpecialty(item.id);
                            setActiveSection("appointments");
                          }}
                          className="w-full sm:w-auto px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-xs font-bold leading-none shrink-0"
                        >
                          Book Slot Consultation
                        </button>
                      </div>

                    </div>
                  );
                })()}
              </div>

            </div>
          </section>
        )}

        {/* SECTION 3: DOCTORS SECTION */}
        {activeSection === "doctors" && (
          <section id="doctors-section" className="py-12 px-4 sm:px-6 max-w-7xl mx-auto animate-fade-in">
            <div className="text-center max-w-3xl mx-auto mb-10">
              <span className="text-xs font-bold tracking-widest text-brand-500 uppercase">Expert Clinicians</span>
              <h2 className="text-3xl sm:text-4xl font-heading font-medium text-brand-900 mt-1">Our Registered Panel of Homeopath MD Specialists</h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-2">
                Every doctor at Ayush Man Homoeopathy holds standard accredited qualifications from apex medical councils and carries extensive experience in clinical diagnostics.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 items-start">
              
              {/* Left Side: Detail Cards of Doctors */}
              <div className="lg:col-span-8 flex flex-col gap-6">
                {DOCTORS.map((doc) => (
                  <div key={doc.id} className="bg-white rounded-2xl border border-brand-300 p-5 sm:p-7 shadow-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-5">
                      <div className="sm:col-span-3 flex flex-col items-center justify-center bg-brand-50 p-4 rounded-xl border border-brand-100/40">
                        <span className="text-6xl mb-2 select-none" role="img" aria-label="doctor portrait mockup">{doc.avatarUrl}</span>
                        <p className="text-[11px] font-mono font-semibold text-brand-600 px-2 py-0.5 rounded bg-brand-100/80 uppercase">{doc.qualifications}</p>
                      </div>
                      <div className="sm:col-span-9 flex flex-col justify-between">
                        <div>
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 border-b border-brand-100 pb-2 mb-2">
                            <h3 className="font-bold text-lg text-brand-950 font-heading">
                              {doc.name}
                            </h3>
                            <span className="text-[11px] text-slate-500 font-mono">
                              🕰️ Outpatient Hours: {doc.timings}
                            </span>
                          </div>
                          <p className="text-xs text-brand-600 font-bold italic mb-2">{doc.title}</p>
                          <p className="text-xs text-slate-600 leading-relaxed font-sans mt-2">{doc.bio}</p>
                        </div>
                        
                        <div className="mt-4 pt-4 border-t border-brand-100 flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                          <div>
                            <span className="text-[10px] text-slate-400 font-mono block">Primary Specializations:</span>
                            <div className="flex flex-wrap gap-1.5 mt-1">
                              {doc.specialties.map((spec, index) => (
                                <span key={index} className="bg-[#CCD5AE]/30 text-brand-800 text-[10px] px-2.5 py-0.5 rounded-full font-semibold">
                                  {spec}
                                </span>
                              ))}
                            </div>
                          </div>
                          
                          <button 
                            onClick={() => {
                              setNewApDoctor(doc.id);
                              setActiveSection("appointments");
                            }}
                            className="px-4.5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-xs font-bold text-center self-start sm:self-auto"
                          >
                            Reserve Slot Consult
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Right Side: Consultation Policies & Fees */}
              <div className="lg:col-span-4 flex flex-col gap-6">
                
                {/* Policy card */}
                <div className="p-6 bg-[#E9EDC9]/35 border border-brand-300 rounded-2xl">
                  <h4 className="font-bold text-sm text-brand-900 border-b border-brand-200/50 pb-2 mb-3.5 flex items-center gap-2">
                    🏥 Consultation & Clinic Protocols
                  </h4>
                  <ul className="flex flex-col gap-3 text-xs leading-relaxed text-slate-700">
                    <li className="flex items-start gap-2.5">
                      <span className="text-brand-600 font-bold border-l-2 border-brand-600 pl-1.5">First Checkup:</span>
                      <span>Requires 20-30 minutes detailed constitutional profile mapping (habits, thermals, sweat parameters).</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-brand-600 font-bold border-l-2 border-brand-600 pl-1.5">Appointment Duration:</span>
                      <span>Follow-up evaluations run 10-15 minutes.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-brand-600 font-bold border-l-2 border-brand-600 pl-1.5">Consultation Fees:</span>
                      <span>Extremely affordable starting at ₹250 – ₹400 based on specialist. Follow-ups include lower-cost medical revisions.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-brand-600 font-bold border-l-2 border-brand-600 pl-1.5">Sunday Slot Option:</span>
                      <span>Sunday slots are exceptionally busy and highly in demand. Advised to book slots 24 hrs prior!</span>
                    </li>
                  </ul>
                  <div className="bg-white/80 border border-brand-300 p-3 rounded-lg mt-4 text-xs font-mono font-semibold text-brand-800 text-center">
                    📞 Helpline Contact: {CLINIC_INFO.contact.phone}
                  </div>
                </div>

                {/* FAQ block */}
                <div className="p-6 bg-white border border-brand-100 rounded-2xl flex flex-col gap-3">
                  <h5 className="font-bold text-xs text-brand-500 uppercase tracking-wider mb-2">Frequently Asked</h5>
                  
                  <div>
                    <p className="text-xs font-bold text-brand-900">Q: Does Homeopathy have side effects?</p>
                    <p className="text-[11px] text-slate-500 mt-1">A: Absolutely none. Natural dilution potentization extracts thermal medical power, eliminating raw substance chemical toxicity.</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-brand-900">Q: Can I take other medicine too?</p>
                    <p className="text-[11px] text-slate-500 mt-1">A: Yes, standard insulin/heart medications do not directly conflict. Speak to Dr. Sandhya for tailored guides.</p>
                  </div>
                </div>

              </div>

            </div>
          </section>
        )}

        {/* SECTION 4: AI ASSISTANT CHAT BOT SECTION */}
        {activeSection === "ai-assistant" && (
          <section id="ai-assistant-section" className="py-12 px-4 sm:px-6 max-w-5xl mx-auto animate-fade-in">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <span className="text-xs font-bold tracking-widest text-[#5A6D56] uppercase">AI Health Companion</span>
              <h2 className="text-3xl sm:text-4xl font-heading font-medium text-brand-900 mt-1">Consult Ayush AI Chat assistant</h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-2">
                Get answers about how natural homeopathy treats diseases, identify which doctor suits your constitution, and find solutions for clinical queries easily.
              </p>
            </div>

            {/* Chat Workspace styled based on Natural healing theme */}
            <div className="bg-white rounded-2xl border border-brand-300 shadow-sm overflow-hidden flex flex-col h-[520px]">
              
              {/* Chat Header banner */}
              <div className="bg-brand-700 text-brand-50 py-3.5 px-5 flex justify-between items-center border-b border-brand-800">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-brand-600/60 text-white flex items-center justify-center font-bold text-sm">
                    🌿
                  </div>
                  <div>
                    <h3 className="font-bold text-sm leading-tight">Ayush AI Assistant</h3>
                    <p className="text-[10px] text-brand-300 leading-none">Virtual Clinic Counselor • Active Online</p>
                  </div>
                </div>
                
                {/* Quick reset button */}
                <button
                  onClick={() => {
                    if (confirm("Reset current medical chat consultation timeline?")) {
                      setChatMessages([
                        {
                          id: "welcome-id-reset",
                          role: "assistant",
                          content: "History cleared. How can I assist you with your natural healing queries today?",
                          createdAt: new Date().toISOString()
                        }
                      ]);
                    }
                  }}
                  className="text-xs text-brand-300 hover:text-white underline font-medium"
                >
                  Clear Chat
                </button>
              </div>

              {/* Chat message listing scrollpane */}
              <div className="flex-grow overflow-y-auto p-5 space-y-4 bg-brand-50/20">
                {chatMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.role === "user" ? "justify-end" : "justify-start animate-fade-in"}`}
                  >
                    <div className={`max-w-[85%] rounded-2xl p-4 text-xs leading-relaxed ${
                      msg.role === "user"
                        ? "bg-brand-500 text-white rounded-br-none shadow-xs"
                        : "bg-white text-slate-800 shadow-xs border border-brand-100 rounded-bl-none prose prose-slate"
                    }`}>
                      <p className="whitespace-pre-line">
                        {msg.content}
                      </p>
                      <span className={`text-[9px] block text-right mt-1.5 ${
                        msg.role === "user" ? "text-brand-200" : "text-slate-400"
                      }`}>
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
                      </span>
                    </div>
                  </div>
                ))}
                
                {isAiLoading && (
                  <div className="flex justify-start animate-pulse">
                    <div className="bg-white rounded-2xl p-4 text-xs text-slate-400 font-mono shadow-xs border border-brand-100 italic flex items-center gap-2">
                      <span className="w-2 h-2 bg-brand-500 rounded-full animate-bounce"></span>
                      <span className="w-2 h-2 bg-brand-500 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                      <span className="w-2 h-2 bg-brand-500 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                      Ayush AI is evaluating symptoms...
                    </div>
                  </div>
                )}
                
                <div ref={chatBottomRef} />
              </div>

              {/* Quick Preset queries helper buttons */}
              <div className="bg-white border-t border-brand-100 p-3 flex gap-2 overflow-x-auto whitespace-nowrap scrollbar-thin">
                <button
                  onClick={() => sendChatMessage("What is the best treatment for dust allergic rhinitis?")}
                  className="text-[10px] sm:text-xs bg-brand-50 hover:bg-brand-100 text-brand-700 font-semibold px-3 py-1.5 rounded-full border border-brand-200 transition-colors"
                >
                  🌾 Allergic Cold Remedy
                </button>
                <button
                  onClick={() => sendChatMessage("How does Homeopathy treat severe hair fall long term?")}
                  className="text-[10px] sm:text-xs bg-brand-50 hover:bg-brand-100 text-brand-700 font-semibold px-3 py-1.5 rounded-full border border-brand-200 transition-colors"
                >
                  💇 Hair Loss Solution
                </button>
                <button
                  onClick={() => sendChatMessage("Which doctor is best for female thyroid problems?")}
                  className="text-[10px] sm:text-xs bg-brand-50 hover:bg-brand-100 text-brand-700 font-semibold px-3 py-1.5 rounded-full border border-brand-200 transition-colors"
                >
                  👩‍⚕️ Thyroid Specialist
                </button>
                <button
                  onClick={() => sendChatMessage("Can you cure chronic digestive acidity and IBS root cause?")}
                  className="text-[10px] sm:text-xs bg-brand-50 hover:bg-brand-100 text-brand-700 font-semibold px-3 py-1.5 rounded-full border border-brand-200 transition-colors"
                >
                  🔥 Acid reflux & IBS
                </button>
              </div>

              {/* Input action form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendChatMessage(chatInput);
                }}
                className="bg-brand-100/40 p-3 border-t border-brand-200 flex gap-2"
              >
                <input
                  type="text"
                  placeholder="Ask a medical query e.g., symptoms, doctor recommendation..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  className="flex-grow px-4 py-2.5 text-xs bg-white border border-brand-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-500 focus:border-brand-500"
                />
                <button
                  type="submit"
                  disabled={isAiLoading || !chatInput.trim()}
                  className="px-4 bg-brand-600 hover:bg-brand-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white rounded-xl text-xs font-bold flex items-center gap-1 shrink-0"
                >
                  <Send size={12} />
                  Send
                </button>
              </form>

            </div>

            {/* Disclaimer disclaimer */}
            <div className="mt-4 p-4 bg-[#E9EDC9]/20 border border-[#CCD5AE]/40 rounded-xl text-[11px] text-brand-800 italic leading-relaxed text-center">
              ⚠️ <strong>Educational Companion Disclaimer:</strong> Ayush AI represents a clinical informational companion. Homeopathic prescriptions require constitutional symptom evaluations by physical check-ins. Consult our registered BHMS/MD Homeopathy doctors on the booking form below to receive customized treatment folders.
            </div>
          </section>
        )}

        {/* SECTION 5: APPOINTMENTS BOOKING SECTION */}
        {activeSection === "appointments" && (
          <section id="appointments-section" className="py-12 px-4 sm:px-6 max-w-7xl mx-auto animate-fade-in">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <span className="text-xs font-bold tracking-widest text-[#5A6D56] uppercase">Consultation Registration</span>
              <h2 className="text-3xl sm:text-4xl font-heading font-medium text-brand-900 mt-1">Book Your Healthcare Appointment</h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-2">
                Submit details below to reserve clinical outpatient consultation slots. We will contact you back via Phone/WhatsApp within 2 hours to confirm slot timings.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Left Column: Form booking panel */}
              <div className="lg:col-span-7 bg-white rounded-2xl border border-brand-300 p-6 sm:p-8 shadow-sm">
                
                {isSubmitSuccess ? (
                  <div className="bg-emerald-50 text-emerald-950 p-6 rounded-xl border border-emerald-200 flex flex-col items-center text-center gap-3 animate-fade-in" id="booking-success-message">
                    <CheckCircle2 size={44} className="text-emerald-600 animate-bounce" />
                    <h3 className="font-bold text-lg">Appointment Inquiry Registered!</h3>
                    <p className="text-xs text-slate-600 max-w-md">
                      Thank you for trusting Ayush Man Homoeopathy. Our clinic coordinator will call or WhatsApp you at your preferred contact context to confirm details.
                    </p>
                    <div className="bg-white p-4.5 rounded-lg border border-emerald-100 text-left w-full max-w-sm mt-2 text-xs divide-y divide-emerald-50">
                      <div className="pb-1.5 flex justify-between">
                        <span className="font-medium text-slate-500">Scheduled Specialist:</span>
                        <span className="font-bold text-slate-900">
                          {DOCTORS.find(d => d.id === newApDoctor)?.name || "Select Doctor"}
                        </span>
                      </div>
                      <div className="py-1.5 flex justify-between">
                        <span className="font-medium text-slate-500">Day & Slot:</span>
                        <span className="font-bold text-slate-900">
                          {newApDate || "Next Outpatient Day"} ({(newApSlot === "morning") ? "10 AM - 3:30 PM" : "4 PM - 10 PM"})
                        </span>
                      </div>
                      <div className="pt-1.5 flex justify-between">
                        <span className="font-medium text-slate-500">Target Clinical Area:</span>
                        <span className="font-semibold text-slate-800">
                          {SPECIALTIES.find(s => s.id === newApSpecialty)?.title || "General Consultation"}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2.5 mt-4 w-full justify-center">
                      <a 
                        href={`https://wa.me/${CLINIC_INFO.contact.rawWhatsapp}?text=Hi,%20I%20just%20submitted%20my%20appointment%20inquiry%20form%20on%20your%20website.%20Please%20confirm%20my%20booking!`} 
                        target="_blank" 
                        rel="noreferrer" 
                        className="px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 shadow-sm"
                      >
                        <MessageSquare size={13} />
                        Confirm via WhatsApp
                      </a>
                      <button 
                        onClick={() => setIsSubmitSuccess(false)}
                        className="px-4 py-2 bg-slate-100 text-slate-700 text-xs font-bold rounded-lg"
                      >
                        Book Another
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleBookAppointment} className="flex flex-col gap-4">
                    <h3 className="font-bold text-sm text-brand-900 border-b border-brand-100 pb-2 flex items-center gap-1.5">
                      📅 Consultation Inquiry Form
                    </h3>
                    
                    {bookingError && (
                      <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-lg text-xs flex items-center gap-2">
                        <AlertCircle size={14} className="shrink-0" />
                        <span>{bookingError}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Name input */}
                      <div>
                        <label className="text-[11px] font-bold text-brand-700 uppercase tracking-wider block mb-1">Patient Name <span className="text-rose-500">*</span></label>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400"><User size={12} /></span>
                          <input 
                            type="text" 
                            required
                            placeholder="Full name"
                            value={newApName}
                            onChange={(e) => setNewApName(e.target.value)}
                            className="w-full pl-8.5 pr-3 py-2 text-xs border border-brand-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-500"
                          />
                        </div>
                      </div>

                      {/* Age & Gender */}
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[11px] font-bold text-brand-700 uppercase tracking-wider block mb-1">Age</label>
                          <input 
                            type="number" 
                            placeholder="Age"
                            value={newApAge}
                            onChange={(e) => setNewApAge(Number(e.target.value) || "")}
                            className="w-full px-2 py-2 text-xs border border-brand-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-500"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-brand-700 uppercase tracking-wider block mb-1">Gender</label>
                          <select 
                            value={newApGender}
                            onChange={(e) => setNewApGender(e.target.value)}
                            className="w-full px-2 py-2 text-xs border border-brand-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-500 bg-white"
                          >
                            <option value="Female">Female</option>
                            <option value="Male">Male</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Phone input */}
                      <div>
                        <label className="text-[11px] font-bold text-brand-700 uppercase tracking-wider block mb-1">Mobile Contact <span className="text-rose-500">*</span></label>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400"><Phone size={12} /></span>
                          <input 
                            type="tel" 
                            required
                            placeholder="e.g. 9347635632"
                            value={newApPhone}
                            onChange={(e) => setNewApPhone(e.target.value)}
                            className="w-full pl-8.5 pr-3 py-2 text-xs border border-brand-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-500"
                          />
                        </div>
                      </div>

                      {/* WhatsApp input */}
                      <div>
                        <label className="text-[11px] font-bold text-brand-700 uppercase tracking-wider block mb-1">WhatsApp Mobile</label>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400"><MessageSquare size={12} className="text-emerald-500" /></span>
                          <input 
                            type="tel" 
                            placeholder="Leave blank to use mobile number"
                            value={newApWhatsapp}
                            onChange={(e) => setNewApWhatsapp(e.target.value)}
                            className="w-full pl-8.5 pr-3 py-2 text-xs border border-brand-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-500"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Doctor Selection */}
                      <div>
                        <label className="text-[11px] font-bold text-brand-700 uppercase tracking-wider block mb-1">Consultation Specialist Specialist</label>
                        <select 
                          value={newApDoctor}
                          onChange={(e) => setNewApDoctor(e.target.value)}
                          className="w-full px-3 py-2 text-xs border border-brand-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-500 bg-white font-medium"
                        >
                          {DOCTORS.map(doc => (
                            <option key={doc.id} value={doc.id}>
                              {doc.name} – {doc.qualifications} ({doc.timings.split("&")[0]})
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Specialty Selection */}
                      <div>
                        <label className="text-[11px] font-bold text-brand-700 uppercase tracking-wider block mb-1">Primary Clinical Complaint</label>
                        <select 
                          value={newApSpecialty}
                          onChange={(e) => setNewApSpecialty(e.target.value)}
                          className="w-full px-3 py-2 text-xs border border-brand-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-500 bg-white font-medium"
                        >
                          {SPECIALTIES.map(spec => (
                            <option key={spec.id} value={spec.id}>
                              {spec.title}
                            </option>
                          ))}
                          <option value="general-checkup">General Checkup & Wellness Tonic</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Date selection */}
                      <div>
                        <label className="text-[11px] font-bold text-brand-700 uppercase tracking-wider block mb-1">Preferred Consultation Date <span className="text-rose-500">*</span></label>
                        <input 
                          type="date" 
                          required
                          min={new Date().toISOString().split("T")[0]}
                          value={newApDate}
                          onChange={(e) => setNewApDate(e.target.value)}
                          className="w-full px-3 py-2 text-xs border border-brand-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-500 bg-white font-medium"
                        />
                      </div>

                      {/* Time slot toggle */}
                      <div>
                        <label className="text-[11px] font-bold text-brand-700 uppercase tracking-wider block mb-1">Preferred Session time Slot</label>
                        <div className="grid grid-cols-2 gap-2 mt-0.5">
                          <button
                            type="button"
                            onClick={() => setNewApSlot("morning")}
                            className={`py-2 text-xs font-semibold rounded-lg border text-center transition-colors ${
                              newApSlot === "morning"
                                ? "bg-brand-500 text-white border-brand-600"
                                : "bg-white text-brand-800 border-brand-300 hover:bg-brand-50"
                            }`}
                          >
                            🌅 Morning Slot<br />
                            <span className="text-[9px] opacity-75">(10 AM – 3:30 PM)</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setNewApSlot("evening")}
                            className={`py-2 text-xs font-semibold rounded-lg border text-center transition-colors ${
                              newApSlot === "evening"
                                ? "bg-brand-500 text-white border-brand-600"
                                : "bg-white text-brand-800 border-brand-300 hover:bg-brand-50"
                            }`}
                          >
                            🌇 Evening Slot<br />
                            <span className="text-[9px] opacity-75">(4 PM – 10 PM)</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Symptoms Description */}
                    <div>
                      <label className="text-[11px] font-bold text-brand-700 uppercase tracking-wider block mb-1">Symptoms Detail (Previous Treatments / Family History)</label>
                      <textarea 
                        rows={3}
                        placeholder="Please write background symptoms details. E.g. since how many months skin eruptions/allergy triggers started..."
                        value={newApSymptoms}
                        onChange={(e) => setNewApSymptoms(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-brand-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-500"
                      />
                    </div>

                    <button
                      type="submit"
                      className="glow-btn w-full mt-2 py-3 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-lg text-xs tracking-wider uppercase shadow-md active:scale-95"
                    >
                      Request Outpatient Consultation Slot
                    </button>
                  </form>
                )}
              </div>

              {/* Right Column: Track active reservations stored locally */}
              <div className="lg:col-span-5 flex flex-col gap-6">
                
                {/* Active Appointments Registry */}
                <div className="bg-white rounded-2xl border border-brand-300 p-5 sm:p-6 shadow-xs flex flex-col gap-4">
                  <h3 className="font-bold text-xs text-brand-500 uppercase tracking-widest border-b border-brand-100 pb-2 flex items-center justify-between">
                    <span>📋 My Local Consult Inquiry Tracks</span>
                    <span className="bg-brand-100 text-brand-700 text-[10px] px-2 py-0.5 rounded-full font-bold">
                      {appointments.length} Saved
                    </span>
                  </h3>

                  {appointments.length === 0 ? (
                    <div className="text-center py-8 text-slate-400">
                      <Calendar size={28} className="mx-auto mb-2 text-slate-300 animate-pulse" />
                      <p className="text-xs">No pending appointment inquiries tracked locally in this browser cache.</p>
                      <p className="text-[10px] text-slate-400 mt-1">Submit the left form to add your custom tracking details instantly.</p>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3.5 max-h-[380px] overflow-y-auto pr-1">
                      {appointments.map((ap) => {
                        const doctorObj = DOCTORS.find(d => d.id === ap.doctorId);
                        const specialtyObj = SPECIALTIES.find(s => s.id === ap.specialtyId);

                        return (
                          <div key={ap.id} className="p-3.5 bg-brand-50 rounded-xl border border-brand-100 flex flex-col justify-between gap-3 text-xs">
                            <div className="flex justify-between items-start">
                              <div>
                                <h4 className="font-bold text-brand-950 text-sm">{ap.name} ({ap.age} yrs)</h4>
                                <span className="bg-brand-200 text-brand-800 text-[9px] px-1.5 py-0.5 rounded font-bold uppercase block w-max mt-1">
                                  {ap.gender}
                                </span>
                              </div>
                              <button 
                                onClick={() => handleCancelAppointment(ap.id)}
                                className="text-rose-600 hover:bg-rose-50 p-1.5 rounded transition-colors"
                                title="Remove Inquiry Track"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>

                            <div className="space-y-1.5 border-t border-brand-300/10 pt-2 text-[11px] text-slate-600">
                              <p className="flex justify-between">
                                <span className="font-medium">Doctor:</span>
                                <span className="font-bold text-brand-900">{doctorObj?.name || "MD Doctor"}</span>
                              </p>
                              <p className="flex justify-between">
                                <span className="font-medium">Specialty:</span>
                                <span className="font-bold text-brand-900">{specialtyObj?.title || "Homeopathy consult"}</span>
                              </p>
                              <p className="flex justify-between">
                                <span className="font-medium">Preferred Date:</span>
                                <span className="font-semibold text-slate-800">{ap.preferredDate}</span>
                              </p>
                              <p className="flex justify-between">
                                <span className="font-medium">Estimated Slot:</span>
                                <span className="font-semibold text-slate-800">
                                  {ap.timeSlot === "morning" ? "Morning (10AM - 3:30PM)" : "Evening (4PM - 10PM)"}
                                </span>
                              </p>
                            </div>

                            <div className="pt-2 border-t border-brand-300/10 flex justify-between gap-2.5">
                              <span className="text-[10px] font-semibold text-slate-400 self-center">Submitted: {ap.createdAt}</span>
                              <a 
                                href={`https://wa.me/${CLINIC_INFO.contact.rawWhatsapp}?text=Hi,%20I'm%20inquiring%20about%20my%20homeopathy%20appointment%20request%20for%20${ap.name}%20on%20${ap.preferredDate}%20(${ap.timeSlot}).`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[10px] bg-brand-600 hover:bg-brand-700 text-white px-2.5 py-1.5 rounded font-bold flex items-center gap-1 shrink-0"
                              >
                                <MessageSquare size={10} />
                                Chat Now
                              </a>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Important notices card */}
                <div className="bg-brand-50 p-5 rounded-2xl border border-brand-200">
                  <h4 className="font-semibold font-heading text-xs text-brand-900 flex items-center gap-1">
                    📢 Shamshabad Patient Advisory Note
                  </h4>
                  <p className="text-[11px] text-slate-600 leading-relaxed mt-2">
                    Our classical clinic pharmacy features <strong>certified German homeopathic dilutions (Schwabe / Reckeweg / SBL brands)</strong>. If you already have diagnostic report details (thyroid counts, ultrasound sheets, skin biopics), please present documents during your clinical consultation for maximum accurate remedies fitting.
                  </p>
                </div>

              </div>

            </div>
          </section>
        )}

        {/* SECTION 6: EDUCATION & MEDICINE STORE */}
        {activeSection === "education" && (
          <section id="education-section" className="py-12 px-4 sm:px-6 max-w-7xl mx-auto animate-fade-in">
            <div className="text-center max-w-max mx-auto mb-10">
              <span className="text-xs font-bold tracking-widest text-[#5A6D56] uppercase">Homeopathy Guide & Clinical Store</span>
              <h2 className="text-3xl sm:text-4xl font-heading font-medium text-brand-900 mt-1 text-center">Homeopathy Science Guide & Medicine Dispensary</h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-2 max-w-2xl mx-auto">
                Read scientific briefs on constitutional medicine, then submit physical homoeopathic prescriptions or medicine requests directly to our Shamshabad store.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              
              {/* Left Side: Educational Articles */}
              <div className="lg:col-span-7 flex flex-col gap-4">
                <h3 className="text-sm font-bold text-brand-400 uppercase tracking-widest mb-1 flex items-center gap-2 font-mono">
                  <span className="w-6 h-[1px] bg-brand-400"></span> Homeopathy Science Guides
                </h3>

                <div className="flex flex-col gap-4">
                  {HEALTH_SNIPPETS.map((snippet) => {
                    const isExpanded = expandedSnippetId === snippet.id;
                    return (
                      <div 
                        key={snippet.id} 
                        className="bg-white rounded-2xl border border-brand-300 overflow-hidden shadow-xs transition-all"
                      >
                        <div 
                          onClick={() => setExpandedSnippetId(isExpanded ? null : snippet.id)}
                          className="p-5 flex justify-between items-center cursor-pointer hover:bg-brand-50/50 transition-colors"
                        >
                          <div>
                            <span className="bg-[#CCD5AE] text-brand-900 font-bold text-[9px] px-2 py-0.5 rounded uppercase font-mono">
                              {snippet.category}
                            </span>
                            <h4 className="font-bold text-sm sm:text-base text-brand-900 mt-2">
                              {snippet.title}
                            </h4>
                            <p className="text-xs text-slate-400 mt-1 font-mono tracking-tight leading-none">
                              ⏳ {snippet.readTime} • Click to expand
                            </p>
                          </div>
                          <span className="text-brand-600 transition-transform">
                            {isExpanded ? <Minus size={18} /> : <Plus size={18} />}
                          </span>
                        </div>

                        {isExpanded && (
                          <div className="bg-brand-50/20 px-5 pb-5 pt-1 border-t border-brand-100 animate-fade-in text-xs leading-relaxed text-slate-700 divide-y divide-brand-100/50">
                            {snippet.content.map((p, index) => (
                              <p key={index} className="py-2.5 font-sans leading-relaxed">
                                {p}
                              </p>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Side: Medicine Dispensary Store Locator & Inquiry with prescription upload support */}
              <div className="lg:col-span-5" id="medicine-store-locator">
                <div className="bg-white rounded-2xl border border-brand-300 p-6 sm:p-7 shadow-sm">
                  
                  <div className="border-b border-brand-100 pb-3 mb-4">
                    <span className="bg-brand-100 text-brand-700 font-bold px-2 py-0.5 rounded text-[9px] uppercase tracking-wider">
                      🏬 In-House Pharmacy Pharmacy
                    </span>
                    <h3 className="text-lg font-bold font-heading text-brand-900 mt-2">
                      Check Medicine Stock & Submit Prescription
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Our dispensary stocks premium-quality mother tinctures, mineral biochemic tissues, and dilution globules. You can upload clinical prescription files below, or key in details to verify availability.
                    </p>
                  </div>

                  {/* Drag-and-Drop + Manual file upload section */}
                  <form onSubmit={handleStoreInquiry} className="flex flex-col gap-4">
                    
                    {storeStatusMessage && (
                      <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-lg text-xs leading-snug">
                        {storeStatusMessage}
                      </div>
                    )}

                    {/* Drag & Drop Frame */}
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Upload Prescription</label>
                      <div 
                        onDragOver={handleDragOver}
                        onDrop={handleDrop}
                        className="border-2 border-dashed border-brand-300 hover:border-brand-500 rounded-xl p-5 bg-brand-50/50 hover:bg-brand-50 transition-colors flex flex-col items-center justify-center text-center cursor-pointer relative"
                        id="prescription-drop-area"
                      >
                        <input 
                          type="file"
                          accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                          onChange={handleFileChange}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <Upload size={24} className="text-brand-500 animate-pulse" />
                        <span className="text-xs font-bold text-brand-950 mt-2">Drag & Drop prescription here</span>
                        <span className="text-[10px] text-slate-400 mt-0.5">Or tap here to select file from phone storage</span>
                        {uploadedFileName && (
                          <div className="mt-2 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded border border-emerald-100 w-full truncate">
                            📎 Uploaded: {uploadedFileName}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Medicine name text input */}
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Or write Medicine Names & Dilution</label>
                      <input 
                        type="text" 
                        placeholder="e.g., Pulsatilla 30c, Syzygium Jambolanum Q..."
                        value={storeMedName}
                        onChange={(e) => setStoreMedName(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-white border border-brand-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-500"
                      />
                    </div>

                    {/* Additional comments/instructions */}
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Additional Notes</label>
                      <textarea 
                        rows={2}
                        placeholder="Tell us dilution quantity or symptoms summary..."
                        value={medPrescriptionText}
                        onChange={(e) => setMedPrescriptionText(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-white border border-brand-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-500"
                      />
                    </div>

                    <button
                      type="submit"
                      className="glow-btn w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs flex items-center justify-center gap-1.5 transition-colors uppercase tracking-wider"
                    >
                      <MessageSquare size={13} />
                      Verify Stock & Order via WhatsApp
                    </button>
                    
                    <div className="p-3 bg-brand-50 rounded-xl border border-brand-200/50 flex flex-col gap-1.5 mt-1 text-[11px] text-slate-650">
                      <p className="flex justify-between"><strong>Store Timings:</strong> <span>10:00 AM – 10:00 PM</span></p>
                      <p className="flex justify-between"><strong>Inquiry Email:</strong> <span>ayushmanhomoeo@gmail.com</span></p>
                      <p className="flex justify-between"><strong>WhatsApp Store:</strong> <a href="https://wa.me/919347635635" className="text-emerald-700 hover:underline font-bold font-mono">+91 9347635635</a></p>
                      <div className="border-t border-dashed border-brand-200/80 my-1 pt-1.5 flex flex-col gap-1">
                        <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block mb-0.5">Contact Store Pharmacists:</span>
                        <p className="flex justify-between items-center bg-white/60 p-1.5 rounded-lg border border-brand-100/60">
                          <span className="font-semibold text-slate-700">💊 Pharmacist 1</span>
                          <a href="tel:+919160365361" className="text-brand-700 hover:text-brand-900 hover:underline font-bold font-mono text-[11px]">+91 9160365361</a>
                        </p>
                        <p className="flex justify-between items-center bg-white/60 p-1.5 rounded-lg border border-brand-100/60">
                          <span className="font-semibold text-slate-700">💊 Pharmacist 2</span>
                          <a href="tel:+919160365368" className="text-brand-700 hover:text-brand-900 hover:underline font-bold font-mono text-[11px]">+91 9160365368</a>
                        </p>
                      </div>
                    </div>

                  </form>

                </div>
              </div>

            </div>
          </section>
        )}

      </main>

      {/* Styled Footer component */}
      <Footer />

      {/* Floating Action Button for Official Brochure Flyer */}
      <div className="fixed bottom-6 right-6 z-40 hidden md:block animate-pulse hover:animate-none">
        <button
          onClick={() => setIsPosterLightboxOpen(true)}
          className="flex items-center gap-2 px-4 py-3 bg-brand-500 hover:bg-brand-650 text-white font-extrabold rounded-full shadow-lg shadow-brand-500/30 hover:scale-105 transition-all text-[11px] uppercase tracking-wider relative border-2 border-white"
        >
          <span>📋</span> Clinic Flyer Poster
          <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
          </span>
        </button>
      </div>

      {/* Lightbox Modal for Official clinic promotional poster / flyer */}
      {isPosterLightboxOpen && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto" onClick={() => setIsPosterLightboxOpen(false)}>
          <div className="relative bg-white rounded-3xl p-3 sm:p-4 max-w-lg w-full shadow-2xl animate-scale-up" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setIsPosterLightboxOpen(false)}
              className="absolute top-4 right-4 bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 rounded-full p-2 transition-colors z-10"
              aria-label="Close poster lightbox"
            >
              <X size={20} />
            </button>
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                <Logo size={40} className="bg-brand-50 rounded-full p-0.5" />
                <div>
                  <h3 className="font-heading font-extrabold text-brand-950 text-sm tracking-wide uppercase">
                    AYUSHMAN HOMOEOPATHY
                  </h3>
                  <p className="text-[10px] text-slate-500 font-mono font-bold leading-none uppercase">
                    Official Brochure Flyer & Treatment Reference Poster
                  </p>
                </div>
              </div>
              <div className="relative rounded-2xl overflow-hidden border border-slate-200">
                <img
                  src={clinicPosterImg}
                  alt="Ayush Man Homoeopathy Clinic & Store Official Promo Banner Flyer"
                  className="w-full h-auto object-contain max-h-[70vh] rounded-2xl mx-auto"
                />
              </div>
              <div className="flex items-center justify-between text-xs px-1 text-slate-500 font-medium">
                <span>📍 Shamshabad, Hyderabad</span>
                <a
                  href={clinicPosterImg}
                  download="Ayushman_Homoeopathy_Clinic_Poster.jpg"
                  className="px-3 py-1 bg-brand-50 hover:bg-brand-100 text-brand-700 font-semibold rounded-lg text-[11px] transition-colors border border-brand-200"
                >
                  Download Reference Flyer
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
