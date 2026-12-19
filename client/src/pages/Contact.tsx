import { motion } from "framer-motion";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { SocialIcon } from "react-social-icons";
import confetti from "canvas-confetti";
import { useSiteData } from "@/contexts/SiteDataContext";
import { Mail, Phone, MapPin, MessageSquare, CheckCircle2, AlertCircle, Sparkles, Send } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const MESSAGES_ENDPOINT = "https://team-management-system-zq6x.onrender.com/api/v1/messages";
const SUBMIT_TIMEOUT_MS = 70_000;
const SLOW_HINT_AFTER_MS = 6_000;

export default function Contact() {
  const { siteData } = useSiteData();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    projectType: "",
    budget: "",
    message: ""
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<"idle" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [slowSubmit, setSlowSubmit] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitStatus("idle");
    setErrorMessage("");

    const payload = {
      name: formData.name,
      email: formData.email,
      projectType: formData.projectType,
      budget: formData.budget,
      message: formData.message,
    };

    // The message server sleeps when idle and can take up to a minute to wake,
    // so wait long enough for it and tell the visitor why it is slow.
    const controller = new AbortController();
    const abortTimer = setTimeout(() => controller.abort(), SUBMIT_TIMEOUT_MS);
    const slowTimer = setTimeout(() => setSlowSubmit(true), SLOW_HINT_AFTER_MS);

    try {
      const response = await fetch(MESSAGES_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || `Request failed with status ${response.status}`);
      }

      // Trigger celebration confetti
      confetti({
        particleCount: 120,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#1B3022", "#333333", "#10B981"]
      });

      setSubmitStatus("success");
      setFormData({ name: "", email: "", projectType: "", budget: "", message: "" });
    } catch (err: unknown) {
      // Never report success when the message was not delivered: keep what the
      // visitor typed and offer email and WhatsApp with the message filled in.
      console.error("Contact form submission failed:", err);
      setSubmitStatus("error");
      setErrorMessage(
        err instanceof DOMException && err.name === "AbortError"
          ? "Our message server took too long to respond."
          : "We couldn't deliver your message."
      );
    } finally {
      clearTimeout(abortTimer);
      clearTimeout(slowTimer);
      setSlowSubmit(false);
      setSubmitting(false);
    }
  };

  const whatsappCleanNumber = siteData.general.whatsapp.replace(/[^0-9]/g, "");

  const fallbackText = [
    `Name: ${formData.name}`,
    `Email: ${formData.email}`,
    formData.projectType ? `Project type: ${formData.projectType}` : null,
    formData.budget ? `Budget: ${formData.budget}` : null,
    "",
    formData.message,
  ]
    .filter((line) => line !== null)
    .join("\n");
  const fallbackMailto = `mailto:${siteData.general.email}?subject=${encodeURIComponent(
    `Project inquiry from ${formData.name || "website visitor"}`
  )}&body=${encodeURIComponent(fallbackText)}`;
  const fallbackWhatsapp = `https://wa.me/${whatsappCleanNumber}?text=${encodeURIComponent(fallbackText)}`;

  return (
    <div className="min-h-screen flex flex-col bg-background selection:bg-primary/20 selection:text-primary">
      <Navbar />

      <main className="flex-1 py-16 md:py-24">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24">
            {/* Left Column: Direct Contact & Info */}
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-mono uppercase tracking-widest mb-4">
                <Sparkles className="w-3 h-3 text-primary" /> Engineering Advisory
              </div>

              <h1 className="text-4xl md:text-7xl font-serif font-bold text-primary mb-6">
                Let's talk architecture.
              </h1>
              <p className="text-base md:text-xl text-muted-foreground mb-12 font-sans leading-relaxed">
                Whether you have an immediate mission-critical deployment or want an engineering review of your existing stack, our partners are ready to assist.
              </p>

              <div className="space-y-6 mb-12">
                <div className="flex items-center gap-4 text-muted-foreground">
                  <div className="w-10 h-10 rounded-lg bg-secondary/80 flex items-center justify-center text-primary shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] uppercase font-mono tracking-wider text-muted-foreground block">Email Inquiry</span>
                    <a href={`mailto:${siteData.general.email}`} className="text-base font-serif font-bold text-primary hover:underline">
                      {siteData.general.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-muted-foreground">
                  <div className="w-10 h-10 rounded-lg bg-secondary/80 flex items-center justify-center text-primary shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] uppercase font-mono tracking-wider text-muted-foreground block">Direct Phone</span>
                    <a href={`tel:${siteData.general.phone}`} className="text-base font-serif font-bold text-primary hover:underline">
                      {siteData.general.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-muted-foreground">
                  <div className="w-10 h-10 rounded-lg bg-secondary/80 flex items-center justify-center text-primary shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] uppercase font-mono tracking-wider text-muted-foreground block">Location</span>
                    <span className="text-base font-serif font-bold text-primary">
                      {siteData.general.location}
                    </span>
                  </div>
                </div>
              </div>

              {/* Direct WhatsApp Quick Contact */}
              <div className="p-6 rounded-xl bg-secondary/40 border border-border mb-10 space-y-3">
                <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-mono text-xs uppercase tracking-wider font-semibold">
                  <MessageSquare className="w-4 h-4" /> Instant WhatsApp Response
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Need rapid feedback on an active RFP or urgent technical question? Connect directly with our on-call engineering lead.
                </p>
                <a
                  href={`https://wa.me/${whatsappCleanNumber}?text=Hello%20AlphaGroupOfDevelopers,%20I%20would%20like%20to%20discuss%20a%20software%20project.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5" /> Chat on WhatsApp
                </a>
              </div>

              {/* Social Icons */}
              <div className="space-y-3">
                <span className="text-xs uppercase font-mono tracking-widest text-muted-foreground block">Follow Our Work</span>
                <div className="flex flex-wrap gap-2.5">
                  {siteData.socialLinks.map((social) => (
                    <SocialIcon
                      key={social.id}
                      url={social.url}
                      target="_blank"
                      fgColor="#ffffff"
                      bgColor="#1B3022"
                      style={{ height: 36, width: 36 }}
                      className="hover:scale-110 transition-transform duration-300"
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Consultation Form */}
            <div className="bg-card p-8 md:p-12 rounded-xl border border-border shadow-lg">
              <h3 className="text-2xl font-serif font-bold text-primary mb-2">Send an Inquiry</h3>
              <p className="text-xs text-muted-foreground mb-8">
                Fill out the form below. We typically respond within 24 hours with an initial review.
              </p>

              {submitStatus === "success" && (
                <div className="mb-6 p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                  <div className="text-xs leading-relaxed">
                    <p className="font-bold mb-1">Message Received!</p>
                    Thank you for reaching out. One of our lead engineers will contact you shortly to schedule an introductory discussion.
                  </div>
                </div>
              )}

              {submitStatus === "error" && (
                <div
                  role="alert"
                  className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-700 dark:text-red-300 flex items-start gap-3"
                >
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  <div className="text-xs leading-relaxed">
                    <p className="font-bold mb-1">Your message was not sent</p>
                    {errorMessage} Your details are still in the form. Please try again, or send the same message directly:
                    <div className="mt-3 flex flex-wrap gap-2">
                      <a
                        href={fallbackMailto}
                        className="inline-flex items-center gap-1.5 rounded-md border border-current px-3 py-1.5 font-semibold hover:bg-red-500/10"
                      >
                        <Mail className="w-3.5 h-3.5" /> Send by email
                      </a>
                      <a
                        href={fallbackWhatsapp}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-md border border-current px-3 py-1.5 font-semibold hover:bg-red-500/10"
                      >
                        <MessageSquare className="w-3.5 h-3.5" /> Send on WhatsApp
                      </a>
                    </div>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    required
                    placeholder="e.g. Kwame Mensah"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Work Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    required
                    placeholder="kwame@company.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="projectType">Project Discipline</Label>
                    <Select
                      value={formData.projectType}
                      onValueChange={(val) => setFormData({ ...formData, projectType: val })}
                    >
                      <SelectTrigger id="projectType">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Web & Digital Platforms">Web & Digital Platforms</SelectItem>
                        <SelectItem value="Custom Software Engineering">Custom Software Engineering</SelectItem>
                        <SelectItem value="System Stability & Security">System Stability & Security</SelectItem>
                        <SelectItem value="Technical Consulting">Technical Consulting</SelectItem>
                        <SelectItem value="Other">Other Engagement</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="budget">Estimated Scope</Label>
                    <Select
                      value={formData.budget}
                      onValueChange={(val) => setFormData({ ...formData, budget: val })}
                    >
                      <SelectTrigger id="budget">
                        <SelectValue placeholder="Scope level" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Prototype / MVP">Prototype / MVP</SelectItem>
                        <SelectItem value="Standard Production">Standard Production</SelectItem>
                        <SelectItem value="Enterprise / High Scale">Enterprise / High Scale</SelectItem>
                        <SelectItem value="Advisory / Audit">Advisory / Audit</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="message">Project Overview & Objectives *</Label>
                  <Textarea
                    id="message"
                    required
                    rows={4}
                    placeholder="Tell us about the problem you are solving, expected timeline, and target audience..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  />
                </div>

                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-primary hover:bg-primary/90 text-background py-6 text-sm font-sans gap-2"
                >
                  {submitting ? "Sending..." : "Submit Inquiry"} <Send className="w-4 h-4 ml-1" />
                </Button>
                {slowSubmit && (
                  <p className="text-xs text-muted-foreground text-center" aria-live="polite">
                    Still sending: our message server can take up to a minute to wake up. Please keep this page open.
                  </p>
                )}
              </form>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
