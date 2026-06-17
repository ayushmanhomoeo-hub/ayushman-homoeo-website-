import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // AI chat API route with server-side Gemini key protection
  app.post("/api/chat", async (req, res) => {
    try {
      const { messages } = req.body;
      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: "Invalid messages format. Expected array." });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
        // Fallback mock responses when API key is not configured yet
        const lastUserMsg = messages[messages.length - 1]?.content?.toLowerCase() || "";
        let reply = "Welcome to Ayush Man Homoeopathy Clinic! I am Ayush AI. (Note: To enable real AI responses, please add your GEMINI_API_KEY in the Settings > Secrets menu in AI Studio. Currently running in demo mode).\n\nBased on your message, we have specialized homeopathic doctors ready to help. Our clinic in Shamshabad treats allergies, skin issues, hair fall, migraine, and women's/children's health safely and naturally. Would you like me to guide you to our appointment booking section?";
        
        if (lastUserMsg.includes("allergy") || lastUserMsg.includes("cough") || lastUserMsg.includes("respiratory") || lastUserMsg.includes("asthma")) {
          reply = "For Allergies and Respiratory issues, **Dr. Sangeeth, BHMS, MD (Homoeo)** is our leading specialist. Classical homeopathy treats hypersensitivity naturally by strengthening the immune response, without drowsy side-effects. \n\nI highly recommend scheduling a consultation with Dr. Sangeeth using our Quick Booking launcher below!";
        } else if (lastUserMsg.includes("skin") || lastUserMsg.includes("eczema") || lastUserMsg.includes("psoriasis") || lastUserMsg.includes("acne")) {
          reply = "Skin disorders are deeply linked to constitutional factors. **Dr. Abhishek, BHMS** specializes in chronic skin diseases like eczema, psoriasis, acne, and rashes. Instead of temporary steroid suppression, homeopathy cures from the root. \n\nWe would love to help you find relief. You can easily schedule an appointment with Dr. Abhishek on our website.";
        } else if (lastUserMsg.includes("hair") || lastUserMsg.includes("scalp") || lastUserMsg.includes("dandruff") || lastUserMsg.includes("bald") || lastUserMsg.includes("fall")) {
          reply = "Hair fall and scalp problems are expertly managed by **Dr. Theresa, BHMS, MD (Homoeo)**. She looks into nutrition, thyroid levels, stress factors, and offers natural constitutional homeopathy to promote follicle vitality.\n\nYou can consult Dr. Theresa in Shamshabad. Let me know if you are ready to book an appointment!";
        } else if (lastUserMsg.includes("headache") || lastUserMsg.includes("migraine") || lastUserMsg.includes("pain")) {
          reply = "Migraine and chronic headaches respond exceptionally well to individual homeopathy. **Dr. Theresa, BHMS, MD (Homoeo)** treats severe headaches by addressing triggers and constitutional patterns.\n\nPlease select Dr. Theresa in our Appointment Booking section for a detailed checkup!";
        } else if (lastUserMsg.includes("thyroid") || lastUserMsg.includes("hormone")) {
          reply = "Thyroid disorders are metabolic imbalances that homeopathy restores naturally. Both **Dr. Sandhya, BHMS, MD (Homoeo)** and **Dr. Theresa, BHMS, MD (Homoeo)** carry expert experience managing hypo/hyperthyroidism safely without lifetime pill dependencies. \n\nWould you like to reserve a consultation slot?";
        } else if (lastUserMsg.includes("child") || lastUserMsg.includes("pediatric") || lastUserMsg.includes("women") || lastUserMsg.includes("period") || lastUserMsg.includes("pregnancy")) {
          reply = "For Women's Health & Children's Care, **Dr. Sandhya, BHMS, MD (Homoeo)** conducts deep individual consultation. Homeopathic medicines are extremely gentle, completely sweet, and safe for infants and expectant mothers alike.\n\nYou can book an appointment with Dr. Sandhya right here on our site!";
        } else if (lastUserMsg.includes("digest") || lastUserMsg.includes("stomach") || lastUserMsg.includes("acidity") || lastUserMsg.includes("ibs")) {
          reply = "Digestive complaints and acidity are perfectly balanced under **Dr. Anusha, BHMS**. She guides patients through custom homeopathic therapy combined with holistic dietary and lifestyle advice.\n\nYou can book a quick consult with Dr. Anusha using the form on this page.";
        } else if (lastUserMsg.includes("doctor") || lastUserMsg.includes("who") || lastUserMsg.includes("list")) {
          reply = "We have 5 wonderful doctors available at Ayush Man Homoeopathy Clinic:\n\n1. **Dr. Sandhya, MD (Homoeo)** - Chronic diseases, Women's & Children's health.\n2. **Dr. Sangeeth, MD (Homoeo)** - Respiratory, Asthmatic, Joint & Joints pain.\n3. **Dr. Theresa, MD (Homoeo)** - Migraines, Thyroid, Hair fall & Scalp diagnostics.\n4. **Dr. Anusha, BHMS** - Digestive problems, Stress, insomnia, Lifestyle counseling.\n5. **Dr. Abhishek, BHMS** - Advanced skin diseases, Wellness controls.\n\nAll our doctors conduct high-care physical & online consulting.";
        }

        return res.json({ text: reply });
      }

      // Initialize GoogleGenAI SDK safely
      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      // System instruction defining clinic info, specialties, and guidelines
      const systemInstruction = `You are Ayush AI, the compassionate virtual health companion for "Ayush Man Homoeopathy Clinic & Store" in Shamshabad, Hyderabad.
Your purpose is to welcome patients, guide them on how safe and natural classical homeopathy treats the root causes of diseases, recommend the best clinic doctor from our expert team, and help them consult us.

Our Location & Contact:
- Address: Jr Residency, Bus Stand Colony, R.B. Nagar, Shamshabad, Hyderabad (Telangana - 501218).
- Calling: +91 9347635632 | WhatsApp: +91 9347635635
- Email: ayushmanhomoeo@gmail.com
- Main Slogan: Natural Healing • Personalized Care • Trusted Treatment 🌿

Our Expert Doctors Team (Direct matches based on patient needs):
1. **Dr. Sandhya, BHMS, MD (Homoeo)**: Senior Consultant, pediatric care, women's health issues, endocrine/thyroid, and long-standing chronic ailments.
2. **Dr. Sangeeth, BHMS, MD (Homoeo)**: Senior Consultant, respiratory disorders, inhalant allergies, asthma, custom joint conditions, and rheumatology/arthritis.
3. **Dr. Theresa, BHMS, MD (Homoeo)**: Senior Consultant, migraine & stubborn headaches, severe hair fall & scalp disorders (alopecia, dandruff, psoriasis), thyroid management.
4. **Dr. Anusha, BHMS**: Consultant, gastrological problems (acidity, GERD, gas, IBS), stress, anxiety, sleep disorders, and overall healthy lifestyle counseling.
5. **Dr. Abhishek, BHMS**: Consultant, diverse skin disorders (eczema, psoriasis, allergic rashes, severe acne), general health boost, and family wellness.

Interaction Guidelines:
- State clearly that homeopathic remedies are custom-tailored to each individual patient based on physical, emotional, and social factors.
- Never write specific recipes, dilutions (e.g., Pulsatilla 30c, 1M, or 3 drops morning/night). Explain that they must have a physical or chat consultation with our qualified doctors to get safe, precise prescriptions.
- Keep responses friendly, comforting, clinical, and structured with clean bullet points.
- Encourage them to book a time with the doctor on this page's booking system.
- Maintain Hyderabad/Shamshabad context proudly. It is a highly respected local clinic!`;

      // Formulate past messages format into standard structure for GEMINI SDK
      // The API takes contents and processes them.
      const contents = messages.map((msg) => ({
        role: msg.role === "assistant" ? "model" : "user",
        parts: [{ text: msg.content }],
      }));

      // Generate content via the recommended model gemini-3.5-flash
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: contents,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7,
        },
      });

      const replyText = response.text || "I apologize, I could not process that request. How may I assist you with your health today?";
      res.json({ text: replyText });
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      res.status(500).json({ error: "Sorry, I had trouble connecting to the medical AI assistant. Error: " + error.message });
    }
  });

  // Serve static assets from the 'dist' folder in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
