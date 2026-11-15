"use client";
import { use, useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import ideaAPI from "@/lib/api/idea";
import { useAuth } from "@/app/hooks/useAuth";
import type { Idea } from "@/lib/api/idea";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import BackButton from "@/app/components/BackButton";
import IdeaForm from "@/app/components/IdeaForm";
import { PageLoader } from "@/app/components/Loading";
import { ErrorState } from "@/app/components/EmptyState";
import { useToast } from "@/app/components/Toast";
import { getErrorMessage, logError } from "@/lib/errors";

export default function EditIdeaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { user, isLoggedIn, isLoading: isAuthLoading } = useAuth();
  const { success, error: showError } = useToast();
  const abortControllerRef = useRef<AbortController | null>(null);
  const [idea, setIdea] = useState<Idea | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [rawSubmission, setRawSubmission] = useState("");
  const [summary, setSummary] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    const fetchIdea = async () => {
      setIsLoading(true);
      setError("");
      try {
        const result = await ideaAPI.getIdea(id);
        if (result.status === 200 && result.data) {
          setIdea(result.data);
          setTitle(result.data.title);
          setCategory(result.data.category);
          setRawSubmission(result.data.raw_submission);
          setSummary(result.data.summary);
        } else {
          setError(result.message || "Idea not found");
        }
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }
        logError(err, "fetchIdea:EditIdeaPage");
        const message = getErrorMessage(err);
        setError(message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchIdea();

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [id]);

  const isOwner =
    isLoggedIn && user && idea && user.username === idea.author.username;

  const handleSave = async (vals: {
    title: string;
    category: string;
    raw_submission: string;
    summary: string;
  }) => {
    setIsSaving(true);
    setError("");
    try {
      const result = await ideaAPI.updateIdea(id, vals);
      if (result.status === 200 && result.data) {
        success("Idea updated successfully!");
        router.push(`/idea/${id}`);
      } else {
        throw new Error(result.message || "Failed to update idea");
      }
    } catch (err) {
      logError(err, "handleSave:EditIdeaPage");
      const message = getErrorMessage(err);
      setError(message);
      showError(message);
      throw new Error(message);
    } finally {
      setIsSaving(false);
    }
  };

  if (isAuthLoading || isLoading) {
    return <PageLoader message="Loading idea..." />;
  }

  if (!isLoggedIn) {
    return <PageLoader message="Redirecting to login..." />;
  }

  if (!isOwner) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <main className="pt-24 sm:pt-28 lg:pt-32 px-4">
          <ErrorState
            title="Permission Denied"
            description="You do not have permission to edit this idea."
          />
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <Header />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-28 lg:py-32">
        <div className="bg-white p-8 sm:p-12 rounded-3xl shadow-xl shadow-overlay/5 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-green-500 to-emerald-400"></div>

          <div className="mb-8">
            <BackButton
              fallback={`/idea/${id}`}
              className="inline-flex items-center gap-2 text-neutral-500 hover:text-primary transition-colors mb-6"
            >
              Back to Idea
            </BackButton>
            <h1 className="text-3xl sm:text-4xl font-bold text-primary mb-3">
              Edit Idea
            </h1>
            <p className="text-neutral-500">
              Update your idea details below. Only the owner can edit.
            </p>
          </div>
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl">
              <p className="text-sm text-red-600 font-medium">{error}</p>
            </div>
          )}
          <IdeaForm
            initialValues={{
              title,
              category,
              raw_submission: rawSubmission,
              summary,
            }}
            onSubmit={handleSave}
            submitLabel="Save Changes"
            disabled={isSaving}
          />

          <div className="mt-8 pt-6 border-t border-zinc-100">
            <div className="flex items-start gap-2">
              <span className="w-1 h-1 rounded-full bg-primary mt-2 flex-shrink-0"></span>
              <p className="text-sm text-neutral-500 leading-relaxed">
                <span className="font-medium text-neutral-600">
                  Disclaimer:
                </span>{" "}
                Ideas on Sparkhive may be speculative, incomplete, or exploratory
                by design. This platform exists to surface possibility—not final
                answers.
              </p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}