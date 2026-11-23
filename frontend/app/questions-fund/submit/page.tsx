"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import { questionsFundAPI } from "@/lib/api/questionsFund";
import { useAuth } from "@/app/hooks/useAuth";
import { useToast } from "@/app/components/Toast";
import type { CreateQuestionData } from "@/lib/api/questionsFund";
import { CATEGORIES, getSubcategories } from "@/lib/constants/categories";
import Image from "next/image";

const STEPS = [
  "Sponsor Info",
  "The Question",
  "Problem Context",
  "Constraints",
  "Future Applications",
  "Review & Submit",
];

export default function SubmitQuestionPage() {
  const router = useRouter();
  const { isLoggedIn, isPartner, isAdmin, isLoading } = useAuth();
  const toast = useToast();

  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Logo upload state
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  // Form data
  const [sponsorName, setSponsorName] = useState("");
  const [sponsorLogoUrl, setSponsorLogoUrl] = useState("");
  const [sponsorWebsite, setSponsorWebsite] = useState("");
  const [category, setCategory] = useState("");
  const [subcategory, setSubcategory] = useState("");
  const [title, setTitle] = useState("");
  const [problemDescription, setProblemDescription] = useState("");
  const [constraints, setConstraints] = useState<string[]>([""]);
  const [timeHorizon, setTimeHorizon] = useState("");
  const [futureApplications, setFutureApplications] = useState("");
  const [closingDate, setClosingDate] = useState("");

  useEffect(() => {
    if (!isLoading && !isLoggedIn) {
      router.push("/login");
    } else if (!isLoading && !isPartner && !isAdmin) {
      router.push("/questions-fund");
    }
  }, [isLoading, isLoggedIn, isPartner, isAdmin, router]);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Client-side validation
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Invalid file type. Please upload a JPG, PNG, WEBP, or GIF image.");
      return;
    }
    if (file.size > 1 * 1024 * 1024) {
      toast.error("Image is too large. Maximum size is 1 MB.");
      return;
    }

    // Show local preview immediately
    const objectUrl = URL.createObjectURL(file);
    setLogoPreview(objectUrl);

    // Upload to backend
    setIsUploadingLogo(true);
    try {
      const result = await questionsFundAPI.uploadSponsorLogo(file);
      setSponsorLogoUrl(result.url);
      toast.success("Logo uploaded!");
    } catch {
      toast.error("Failed to upload logo. Please try again.");
      setLogoPreview(null);
      setSponsorLogoUrl("");
    } finally {
      setIsUploadingLogo(false);
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 0:
        return sponsorName.trim() && category.trim() && (category === "Others" || subcategory.trim());
      case 1:
        return title.trim().length >= 10;
      case 2:
        return problemDescription.trim().length >= 50;
      case 3:
        return true;
      case 4:
        return true;
      case 5:
        return true;
      default:
        return false;
    }
  };

  const addConstraint = () => setConstraints([...constraints, ""]);
  const removeConstraint = (i: number) => setConstraints(constraints.filter((_, idx) => idx !== i));
  const updateConstraint = (i: number, val: string) => {
    const updated = [...constraints];
    updated[i] = val;
    setConstraints(updated);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const data: CreateQuestionData = {
        title: title.trim(),
        sponsorName: sponsorName.trim(),
        sponsorLogoUrl: sponsorLogoUrl.trim() || undefined,
        sponsorWebsite: sponsorWebsite.trim() || undefined,
        category: category.trim(),
        subcategory: subcategory.trim(),
        problemDescription: problemDescription.trim(),
        constraints: constraints.filter((c) => c.trim()),
        timeHorizon: timeHorizon.trim() || undefined,
        futureApplications: futureApplications.trim() || undefined,
        closingDate: closingDate || undefined,
      };

      await questionsFundAPI.submitQuestion(data);
      toast.success("Question submitted successfully! It will be reviewed by an admin.");
      router.push("/questions-fund");
    } catch {
      toast.error("Failed to submit question");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading || (!isPartner && !isAdmin)) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <Header />

      <div className="pt-28 sm:pt-36 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-primary mb-2">Submit a Sponsored Question</h1>
            <p className="text-sm text-muted-foreground">Complete all steps to submit your question for community exploration</p>
          </div>

          {/* Progress */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-2">
              {STEPS.map((step, i) => (
                <div key={step} className="flex flex-col items-center flex-1">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${i < currentStep ? "bg-accent text-white" : i === currentStep ? "bg-primary text-white" : "bg-zinc-200 text-zinc-400"}`}>
                    {i < currentStep ? (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                    ) : (
                      i + 1
                    )}
                  </div>
                  <span className="text-[10px] mt-1 text-muted-foreground text-center hidden sm:block">{step}</span>
                </div>
              ))}
            </div>
            <div className="h-1 bg-zinc-200 rounded-full mt-2">
              <div className="h-full bg-accent rounded-full transition-all duration-300" style={{ width: `${((currentStep) / (STEPS.length - 1)) * 100}%` }} />
            </div>
          </div>

          {/* Form Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-border/30 p-6 sm:p-8">
            {/* Step 1: Sponsor Info */}
            {currentStep === 0 && (
              <div className="space-y-5">
                <h2 className="text-xl font-bold text-primary">Sponsor Information</h2>
                <div>
                  <label className="block text-sm font-semibold text-primary mb-2">Organization Name <span className="text-destructive">*</span></label>
                  <input type="text" value={sponsorName} onChange={(e) => setSponsorName(e.target.value)} placeholder="e.g. MIT, Shell, Gates Foundation" className="w-full px-4 py-3 bg-zinc-50 border-none rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/20 focus:bg-white transition-all text-primary placeholder-neutral-400" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-primary mb-2">Sponsor Logo <span className="text-muted-foreground font-normal">(optional, max 1 MB)</span></label>
                  <div className="flex items-center gap-4">
                    {/* Preview */}
                    {logoPreview ? (
                      <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-border/30 flex-shrink-0">
                        <Image src={logoPreview} alt="Logo preview" fill className="object-cover" />
                        {isUploadingLogo && (
                          <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
                            <div className="w-5 h-5 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                          </div>
                        )}
                      </div>
                    ) : (
                      <div
                        onClick={() => logoInputRef.current?.click()}
                        className="w-16 h-16 rounded-xl bg-zinc-100 border-2 border-dashed border-border/50 flex items-center justify-center flex-shrink-0 cursor-pointer hover:bg-zinc-200 hover:border-accent/40 transition-all"
                      >
                        {isUploadingLogo ? (
                          <div className="w-5 h-5 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <svg className="w-6 h-6 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
                          </svg>
                        )}
                      </div>
                    )}
                    <div className="flex-1">
                      <input
                        ref={logoInputRef}
                        type="file"
                        accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
                        onChange={handleLogoUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => logoInputRef.current?.click()}
                        disabled={isUploadingLogo}
                        className="px-4 py-2 text-sm font-semibold rounded-xl bg-zinc-100 text-primary hover:bg-zinc-200 transition-all disabled:opacity-50"
                      >
                        {isUploadingLogo ? "Uploading..." : logoPreview ? "Change Image" : "Choose Image"}
                      </button>
                      {sponsorLogoUrl && (
                        <p className="text-xs text-green-600 mt-1.5 flex items-center gap-1">
                          <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                          Uploaded successfully
                        </p>
                      )}
                      {!sponsorLogoUrl && !isUploadingLogo && (
                        <p className="text-xs text-neutral-400 mt-1.5">JPG, PNG, WEBP or GIF · Max 1 MB</p>
                      )}
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-primary mb-2">Category <span className="text-destructive">*</span></label>
                  <select 
                    value={category} 
                    onChange={(e) => {
                      setCategory(e.target.value);
                      setSubcategory(""); // Reset subcategory on category change
                    }} 
                    className="w-full px-4 py-3 bg-zinc-50 border-none rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/20 focus:bg-white transition-all text-primary"
                  >
                    <option value="">Select Category</option>
                    {CATEGORIES.map(cat => (
                      <option key={cat.id} value={cat.label}>{cat.label}</option>
                    ))}
                  </select>
                </div>
                {category && category !== "Others" && (
                  <div>
                    <label className="block text-sm font-semibold text-primary mb-2">Sub-category <span className="text-destructive">*</span></label>
                    <select 
                      value={subcategory} 
                      onChange={(e) => setSubcategory(e.target.value)} 
                      className="w-full px-4 py-3 bg-zinc-50 border-none rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/20 focus:bg-white transition-all text-primary"
                    >
                      <option value="">Select Sub-category</option>
                      {getSubcategories(category).map(sub => (
                        <option key={sub} value={sub}>{sub}</option>
                      ))}
                    </select>
                  </div>
                )}
                <div>
                  <label className="block text-sm font-semibold text-primary mb-2">Website <span className="text-muted-foreground font-normal">(optional)</span></label>
                  <input type="url" value={sponsorWebsite} onChange={(e) => setSponsorWebsite(e.target.value)} placeholder="https://example.com" className="w-full px-4 py-3 bg-zinc-50 border-none rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/20 focus:bg-white transition-all text-primary placeholder-neutral-400" />
                </div>
              </div>
            )}

            {/* Step 2: The Question */}
            {currentStep === 1 && (
              <div className="space-y-5">
                <h2 className="text-xl font-bold text-primary">The Central Question</h2>
                <p className="text-sm text-muted-foreground">Craft a compelling, open-ended question (50–250 characters)</p>
                <textarea value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. How could we redesign supply chains to be fully circular by 2040?" rows={4} maxLength={250} className="w-full px-4 py-3 bg-zinc-50 border-none rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/20 focus:bg-white transition-all text-primary placeholder-neutral-400 text-lg resize-none" />
                <p className="text-xs text-muted-foreground text-right">{title.length}/250</p>
              </div>
            )}

            {/* Step 3: Problem Context */}
            {currentStep === 2 && (
              <div className="space-y-5">
                <h2 className="text-xl font-bold text-primary">Problem Context</h2>
                <p className="text-sm text-muted-foreground">Describe the context behind the question (150–500 words)</p>
                <textarea value={problemDescription} onChange={(e) => setProblemDescription(e.target.value)} placeholder="Explain the problem space, why this question matters, and what has been tried before..." rows={8} className="w-full px-4 py-3 bg-zinc-50 border-none rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/20 focus:bg-white transition-all text-primary placeholder-neutral-400 resize-none" />
                <p className="text-xs text-muted-foreground text-right">{problemDescription.length} characters</p>
              </div>
            )}

            {/* Step 4: Constraints */}
            {currentStep === 3 && (
              <div className="space-y-5">
                <h2 className="text-xl font-bold text-primary">Constraints & Parameters</h2>
                <p className="text-sm text-muted-foreground">Add any constraints the hypotheses should consider (optional)</p>
                {constraints.map((c, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <input type="text" value={c} onChange={(e) => updateConstraint(i, e.target.value)} placeholder={`Constraint ${i + 1}`} className="flex-1 px-4 py-3 bg-zinc-50 border-none rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/20 focus:bg-white transition-all text-primary placeholder-neutral-400" />
                    {constraints.length > 1 && (
                      <button onClick={() => removeConstraint(i)} className="w-10 h-10 rounded-xl bg-red-50 text-red-400 flex items-center justify-center hover:bg-red-100 transition-all">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                      </button>
                    )}
                  </div>
                ))}
                <button onClick={addConstraint} className="text-sm font-semibold text-accent hover:text-accent/80 transition-colors">+ Add Another Constraint</button>
              </div>
            )}

            {/* Step 5: Future Applications */}
            {currentStep === 4 && (
              <div className="space-y-5">
                <h2 className="text-xl font-bold text-primary">Future Applications</h2>
                <div>
                  <label className="block text-sm font-semibold text-primary mb-2">How will insights be used?</label>
                  <textarea value={futureApplications} onChange={(e) => setFutureApplications(e.target.value)} placeholder="Describe how you plan to use the community's insights..." rows={4} className="w-full px-4 py-3 bg-zinc-50 border-none rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/20 focus:bg-white transition-all text-primary placeholder-neutral-400 resize-none" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-primary mb-2">Time Horizon</label>
                  <input type="text" value={timeHorizon} onChange={(e) => setTimeHorizon(e.target.value)} placeholder="e.g. 10–20 years" className="w-full px-4 py-3 bg-zinc-50 border-none rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/20 focus:bg-white transition-all text-primary placeholder-neutral-400" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-primary mb-2">Closing Date <span className="text-muted-foreground font-normal">(optional)</span></label>
                  <input type="date" value={closingDate} onChange={(e) => setClosingDate(e.target.value)} className="w-full px-4 py-3 bg-zinc-50 border-none rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/20 focus:bg-white transition-all text-primary" />
                </div>
              </div>
            )}

            {/* Step 6: Review */}
            {currentStep === 5 && (
              <div className="space-y-5">
                <h2 className="text-xl font-bold text-primary">Review Your Question</h2>
                <div className="space-y-4">
                  <div className="p-4 bg-zinc-50 rounded-xl">
                    <p className="text-xs font-bold text-primary/50 uppercase tracking-wider mb-2">Sponsor</p>
                    <div className="flex items-center gap-3">
                      {logoPreview && (
                        <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-border/30 flex-shrink-0">
                          <Image src={logoPreview} alt="Logo" fill className="object-cover" />
                        </div>
                      )}
                      <div>
                        <p className="text-primary font-semibold">{sponsorName}</p>
                        <p className="text-sm text-muted-foreground">{category} {subcategory && `> ${subcategory}`}</p>
                      </div>
                    </div>
                  </div>
                  <div className="p-4 bg-zinc-50 rounded-xl">
                    <p className="text-xs font-bold text-primary/50 uppercase tracking-wider mb-1">The Question</p>
                    <p className="text-primary font-bold text-lg">{title}</p>
                  </div>
                  <div className="p-4 bg-zinc-50 rounded-xl">
                    <p className="text-xs font-bold text-primary/50 uppercase tracking-wider mb-1">Problem Context</p>
                    <p className="text-sm text-muted-foreground leading-relaxed">{problemDescription}</p>
                  </div>
                  {constraints.filter((c) => c.trim()).length > 0 && (
                    <div className="p-4 bg-zinc-50 rounded-xl">
                      <p className="text-xs font-bold text-primary/50 uppercase tracking-wider mb-1">Constraints</p>
                      <ul className="space-y-1">
                        {constraints.filter((c) => c.trim()).map((c, i) => (
                          <li key={i} className="text-sm text-muted-foreground flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-accent/50" />{c}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {(futureApplications || timeHorizon || closingDate) && (
                    <div className="p-4 bg-zinc-50 rounded-xl">
                      <p className="text-xs font-bold text-primary/50 uppercase tracking-wider mb-1">Additional Info</p>
                      {futureApplications && <p className="text-sm text-muted-foreground mb-1"><strong>Applications:</strong> {futureApplications}</p>}
                      {timeHorizon && <p className="text-sm text-muted-foreground mb-1"><strong>Time Horizon:</strong> {timeHorizon}</p>}
                      {closingDate && <p className="text-sm text-muted-foreground"><strong>Closes:</strong> {closingDate}</p>}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Navigation */}
            <div className="flex items-center justify-between mt-8 pt-6 border-t border-border/30">
              <button onClick={() => setCurrentStep(currentStep - 1)} disabled={currentStep === 0} className="px-5 py-2.5 rounded-xl border border-border/30 text-sm font-semibold text-primary hover:bg-zinc-50 transition-all disabled:opacity-30 disabled:cursor-not-allowed">
                Back
              </button>
              {currentStep < STEPS.length - 1 ? (
                <button onClick={() => setCurrentStep(currentStep + 1)} disabled={!canProceed()} className="px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary-hover transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                  Next
                </button>
              ) : (
                <button onClick={handleSubmit} disabled={isSubmitting} className="px-6 py-2.5 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary-hover transition-all disabled:opacity-50 shadow-lg shadow-primary/20">
                  {isSubmitting ? "Submitting..." : "Submit Question"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
