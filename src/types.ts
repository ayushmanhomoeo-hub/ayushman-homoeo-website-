export interface Doctor {
  id: string;
  name: string;
  qualifications: string;
  title: string;
  specialties: string[];
  avatarUrl: string; // Stock visual background
  bio: string;
  timings: string;
  consultationFee: string;
  languages: string[];
}

export interface Specialty {
  id: string;
  title: string;
  description: string;
  symptoms: string[];
  whyHomeopathy: string;
  benefits: string[];
  iconName: string;
}

export interface AppointmentRequest {
  id: string;
  name: string;
  age: number;
  gender: string;
  phone: string;
  whatsapp: string;
  email: string;
  doctorId: string;
  specialtyId: string;
  preferredDate: string;
  timeSlot: string; // "morning" (10 AM - 3:30 PM) | "evening" (4 PM - 10 PM)
  symptoms: string;
  createdAt: string;
}

export interface Testimonial {
  id: string;
  name: string;
  age: number;
  condition: string;
  feedback: string;
  doctorSeen: string;
  location: string;
  stars: number;
}

export interface HealthSnippet {
  id: string;
  title: string;
  summary: string;
  category: string;
  readTime: string;
  content: string[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}
