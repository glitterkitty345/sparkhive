"use client";

import { useState, useEffect } from "react";
import { adminAPI } from "@/lib/api/admin";
import { useToast } from "@/app/components/Toast";

interface SpotlightIdea {
  _id: string;
  title: string;
  content: string;
  visibility: "pending" | "approved" | "denied" | "hidden";
  createdAt: string;
}

export default function SettingsPage() {
  // General Settings
  const [maxIdeas, setMaxIdeas] = useState<number | "">("");

  // Spotlight Settings
  const [spotlightMode, setSpotlightMode] = useState<"auto" | "manual">("auto");
  const [spotlightLimit, setSpotlightLimit] = useState<number | "">(5);
  const [selectedIdeaIds, setSelectedIdeaIds] = useState<string[]>([]);

  // Idea Selection
  const [availableIdeas, setAvailableIdeas] = useState<SpotlightIdea[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  // UI State
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoadingIdeas, setIsLoadingIdeas] = useState(false);

  const toast = useToast();

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const settings = await adminAPI.getSettings();
        setMaxIdeas(settings.maxIdeasPerUserPerDay ?? "");

        // Load spotlight settings
        if (settings.homepageSpotlight) {
          // Start with defaults
          let mode: "auto" | "manual" = "auto";
          let limit = 5;
          let ids: string[] = [];

          // Override with backend values if they exist
          if (settings.homepageSpotlight.activeMode) {
            mode = settings.homepageSpotlight.activeMode;
          }
          if (typeof settings.homepageSpotlight.limit === "number") {
            limit = settings.homepageSpotlight.limit;
          }
          if (Array.isArray(settings.homepageSpotlight.manualIdeaIds)) {
            ids = settings.homepageSpotlight.manualIdeaIds;
          }

          setSpotlightMode(mode);
          setSpotlightLimit(limit);
          setSelectedIdeaIds(ids);
        }
      } catch (error) {
        console.error("Failed to fetch settings:", error);
        toast.error("Failed to load settings");
      } finally {
        setIsLoading(false);
      }
    };
    fetchSettings();
  }, [toast]);

  // Fetch approved ideas when entering manual mode
  useEffect(() => {
    if (spotlightMode === "manual" && isEditing) {
      (async () => {
        setIsLoadingIdeas(true);
        try {
          const ideas = await adminAPI.getIdeas("approved");
          setAvailableIdeas(ideas);

          setSelectedIdeaIds((prev) =>
            prev.filter((id) => ideas.some((i) => i._id === id)),
          );
        } catch (error) {
          console.error("Failed to fetch approved ideas:", error);
          toast.error("Failed to load ideas");
        } finally {
          setIsLoadingIdeas(false);
        }
      })();
    }
  }, [spotlightMode, isEditing, toast]);

  useEffect(() => {
    if (spotlightMode !== "manual" || !isEditing) return;
    if (spotlightLimit === "") return;

    const limit = Number(spotlightLimit);
    if (!Number.isFinite(limit) || limit < 1) return;

    setSelectedIdeaIds((prev) =>
      prev.length > limit ? prev.slice(0, limit) : prev,
    );
  }, [spotlightLimit, spotlightMode, isEditing]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (maxIdeas === "") {
      toast.error("Max ideas value cannot be empty");
      return;
    }

    const numMaxIdeas = Number(maxIdeas);
    if (numMaxIdeas <= 0) {
      toast.error("Max ideas must be greater than 0");
      return;
    }

    // Validate spotlight limit
    if (spotlightLimit === "") {
      toast.error("Please enter the number of ideas to display");
      return;
    }

    const numSpotlightLimit = Number(spotlightLimit);

    if (numSpotlightLimit < 1) {
      toast.error("Number of ideas to display must be at least 1");
      return;
    }

    // Validate manual mode selections
    if (spotlightMode === "manual" && selectedIdeaIds.length === 0) {
      toast.error("Please select at least one idea for manual mode");
      return;
    }

    if (
      spotlightMode === "manual" &&
      selectedIdeaIds.length > numSpotlightLimit
    ) {
      toast.error(
        `You have selected ${selectedIdeaIds.length} ideas, but the limit is ${numSpotlightLimit}. Please deselect ${selectedIdeaIds.length - numSpotlightLimit} idea(s) or increase the limit.`,
      );
      return;
    }

    setIsSaving(true);
    try {
      type UpdateSettingsPayload = {
        maxIdeasPerUserPerDay: number;
        homepageSpotlight: {
          activeMode: "auto" | "manual";
          limit: number;
          manualIdeaIds: string[];
        };
      };

      // Construct payload matching the backend schema
      const payload: UpdateSettingsPayload = {
        maxIdeasPerUserPerDay: numMaxIdeas,
        homepageSpotlight: {
          activeMode: spotlightMode,
          limit: numSpotlightLimit,
          // Always send manualIdeaIds if we have them, so they are saved even if mode is 'auto'
          manualIdeaIds: selectedIdeaIds,
        },
      };

      await adminAPI.updateSettings(payload);
      toast.success("Settings saved successfully");
      setIsEditing(false);
    } catch (error) {
      console.error("Failed to save settings:", error);
      toast.error("Failed to save settings");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    // Reset to last saved state
    setIsEditing(false);
    // Refetch settings
    const refetch = async () => {
      try {
        const settings = await adminAPI.getSettings();
        setMaxIdeas(settings.maxIdeasPerUserPerDay ?? "");

        if (settings.homepageSpotlight) {
          // Ensure we use the exact same logic as the initial fetch
          let mode: "auto" | "manual" = "auto";
          let limit = 5;
          let ids: string[] = [];

          // Override with backend values if they exist
          if (settings.homepageSpotlight.activeMode) {
            mode = settings.homepageSpotlight.activeMode;
          }
          if (typeof settings.homepageSpotlight.limit === "number") {
            limit = settings.homepageSpotlight.limit;
          }
          if (Array.isArray(settings.homepageSpotlight.manualIdeaIds)) {
            ids = settings.homepageSpotlight.manualIdeaIds;
          }

          setSpotlightMode(mode);
          setSpotlightLimit(limit);
          setSelectedIdeaIds(ids);
        }
      } catch (error) {
        console.error("Failed to refetch settings:", error);
      }
    };
    refetch();
  };

  const toggleIdeaSelection = (ideaId: string) => {
    if (selectedIdeaIds.includes(ideaId)) {
      setSelectedIdeaIds(selectedIdeaIds.filter((id) => id !== ideaId));
    } else {
      // Check limit
      if (selectedIdeaIds.length >= Number(spotlightLimit)) {
        toast.error(`Maximum ${spotlightLimit} ideas can be selected`);
        return;
      }
      setSelectedIdeaIds([...selectedIdeaIds, ideaId]);
    }
  };

  const moveIdea = (fromIndex: number, toIndex: number) => {
    const newIds = [...selectedIdeaIds];
    const [removed] = newIds.splice(fromIndex, 1);
    newIds.splice(toIndex, 0, removed);
    setSelectedIdeaIds(newIds);
  };

  const getSelectedIdeas = () => {
    return selectedIdeaIds
      .map((id) => availableIdeas.find((idea) => idea._id === id))
      .filter(Boolean) as SpotlightIdea[];
  };

  const filteredAvailableIdeas = availableIdeas.filter(
    (idea) =>
      !selectedIdeaIds.includes(idea._id) &&
      (searchQuery === "" ||
        idea.title.toLowerCase().includes(searchQuery.toLowerCase())),
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="w-8 h-8 border-2 border-green-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        {!isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="w-full rounded-lg border border-green-800/50 bg-neutral-800 px-4 py-2 font-medium text-white transition-colors hover:bg-neutral-700 sm:w-auto"
          >
            Edit
          </button>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* General Settings */}
        <div className="rounded-2xl border border-green-800 bg-neutral-900 p-4 shadow-xl sm:p-6">
          <h2 className="text-lg font-semibold text-white mb-4">
            General Settings
          </h2>

          <div>
            <label
              htmlFor="maxIdeas"
              className="block text-sm font-medium text-neutral-300 mb-2"
            >
              Max Ideas Per User Per Day
            </label>
            <input
              type="number"
              id="maxIdeas"
              min="1"
              value={maxIdeas}
              onChange={(e) => {
                const val = e.target.value;
                setMaxIdeas(val === "" ? "" : Number(val));
              }}
              disabled={!isEditing}
              className={`w-full bg-neutral-950 border border-green-800 rounded-lg px-4 py-3 text-white focus:outline-none transition-colors ${
                isEditing
                  ? "focus:border-green-500 cursor-text"
                  : "opacity-60 cursor-not-allowed"
              }`}
            />
            <p className="mt-2 text-sm text-neutral-500">
              Limit the number of ideas a user can submit in a 24-hour period.
            </p>
          </div>
        </div>

        {/* Homepage Spotlight Settings */}
        <div className="rounded-2xl border border-green-800 bg-neutral-900 p-4 shadow-xl sm:p-6">
          <h2 className="text-lg font-semibold text-white mb-4">
            Homepage Spotlight
          </h2>

          {/* Mode Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-neutral-300 mb-3">
              Display Mode
            </label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                disabled={!isEditing}
                onClick={() => setSpotlightMode("auto")}
                className={`flex-1 px-4 py-3 rounded-lg font-medium transition-all ${
                  spotlightMode === "auto"
                    ? "bg-green-600 text-white border-2 border-green-500"
                    : "bg-neutral-950 text-neutral-400 border-2 border-green-800/50 hover:border-green-700"
                } ${!isEditing && "opacity-50 cursor-not-allowed"}`}
              >
                <div className="text-sm font-semibold">Auto Mode</div>
                <div className="text-xs mt-1 opacity-80">Top voted ideas</div>
              </button>
              <button
                type="button"
                disabled={!isEditing}
                onClick={() => setSpotlightMode("manual")}
                className={`flex-1 px-4 py-3 rounded-lg font-medium transition-all ${
                  spotlightMode === "manual"
                    ? "bg-green-600 text-white border-2 border-green-500"
                    : "bg-neutral-950 text-neutral-400 border-2 border-green-800/50 hover:border-green-700"
                } ${!isEditing && "opacity-50 cursor-not-allowed"}`}
              >
                <div className="text-sm font-semibold">Manual Mode</div>
                <div className="text-xs mt-1 opacity-80">Hand-picked ideas</div>
              </button>
            </div>
          </div>

          {/* Limit Input */}
          <div className="mb-6">
            <label
              htmlFor="spotlightLimit"
              className="block text-sm font-medium text-neutral-300 mb-2"
            >
              Number of Ideas to Display
            </label>
            <input
              type="number"
              id="spotlightLimit"
              min="1"
              value={spotlightLimit}
              onChange={(e) => {
                const val = e.target.value;
                setSpotlightLimit(val === "" ? "" : Number(val));
              }}
              disabled={!isEditing}
              className={`w-full bg-neutral-950 border border-green-800 rounded-lg px-4 py-3 text-white focus:outline-none transition-colors ${
                isEditing
                  ? "focus:border-green-500 cursor-text"
                  : "opacity-60 cursor-not-allowed"
              }`}
            />
            <p className="mt-2 text-sm text-neutral-500">
              {spotlightMode === "auto"
                ? "Maximum number of top-voted ideas to show"
                : "Maximum number of ideas you can select"}
            </p>
          </div>

          {/* Manual Mode: Idea Selector */}
          {spotlightMode === "manual" && isEditing && (
            <div className="space-y-4">
              <div className="border-t border-green-800/30 pt-4">
                <h3 className="text-sm font-semibold text-white mb-3">
                  Select Ideas ({selectedIdeaIds.length}/
                  {typeof spotlightLimit === "number" ? spotlightLimit : 0})
                </h3>

                {/* Search Bar */}
                <div className="mb-4">
                  <input
                    type="text"
                    placeholder="Search available ideas..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-neutral-950 border border-green-800 rounded-lg px-4 py-2 text-white text-sm focus:outline-none focus:border-green-500"
                  />
                </div>

                {isLoadingIdeas ? (
                  <div className="flex items-center justify-center p-8">
                    <div className="w-6 h-6 border-2 border-green-500 border-t-transparent rounded-full animate-spin"></div>
                    <span className="ml-3 text-neutral-400">
                      Loading ideas...
                    </span>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* Selected Ideas */}
                    <div>
                      <h4 className="text-xs font-medium text-neutral-400 mb-2 uppercase">
                        Selected Ideas
                      </h4>
                      <div className="bg-neutral-950 border border-green-800/50 rounded-lg p-3 min-h-[200px] max-h-[400px] overflow-y-auto">
                        {selectedIdeaIds.length === 0 ? (
                          <div className="flex items-center justify-center h-full text-neutral-500 text-sm">
                            No ideas selected
                          </div>
                        ) : (
                          <div className="space-y-2">
                            {getSelectedIdeas().map((idea, index) => (
                              <div
                                key={idea._id}
                                className="bg-neutral-900 border border-green-800/30 rounded-lg p-3 flex items-start gap-3"
                              >
                                <div className="flex flex-col gap-1">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      moveIdea(index, Math.max(0, index - 1))
                                    }
                                    disabled={index === 0}
                                    className="text-green-400 hover:text-green-300 disabled:opacity-30 disabled:cursor-not-allowed"
                                    title="Move up"
                                  >
                                    <svg
                                      className="w-4 h-4"
                                      fill="none"
                                      stroke="currentColor"
                                      viewBox="0 0 24 24"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M5 15l7-7 7 7"
                                      />
                                    </svg>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      moveIdea(
                                        index,
                                        Math.min(
                                          selectedIdeaIds.length - 1,
                                          index + 1,
                                        ),
                                      )
                                    }
                                    disabled={
                                      index === selectedIdeaIds.length - 1
                                    }
                                    className="text-green-400 hover:text-green-300 disabled:opacity-30 disabled:cursor-not-allowed"
                                    title="Move down"
                                  >
                                    <svg
                                      className="w-4 h-4"
                                      fill="none"
                                      stroke="currentColor"
                                      viewBox="0 0 24 24"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M19 9l-7 7-7-7"
                                      />
                                    </svg>
                                  </button>
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="flex-1 min-w-0">
                                      <div className="text-xs font-medium text-green-400 mb-1">
                                        #{index + 1}
                                      </div>
                                      <div className="text-sm font-medium text-white line-clamp-2">
                                        {idea.title}
                                      </div>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        toggleIdeaSelection(idea._id)
                                      }
                                      className="text-red-400 hover:text-red-300 flex-shrink-0"
                                      title="Remove"
                                    >
                                      <svg
                                        className="w-5 h-5"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                      >
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth={2}
                                          d="M6 18L18 6M6 6l12 12"
                                        />
                                      </svg>
                                    </button>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Available Ideas */}
                    <div>
                      <h4 className="text-xs font-medium text-neutral-400 mb-2 uppercase">
                        Available Ideas
                      </h4>
                      <div className="bg-neutral-950 border border-green-800/50 rounded-lg p-3 min-h-[200px] max-h-[400px] overflow-y-auto">
                        {filteredAvailableIdeas.length === 0 ? (
                          <div className="flex items-center justify-center h-full text-neutral-500 text-sm">
                            {searchQuery
                              ? "No ideas found"
                              : "All ideas selected"}
                          </div>
                        ) : (
                          <div className="space-y-2">
                            {filteredAvailableIdeas.map((idea) => (
                              <div
                                key={idea._id}
                                className="bg-neutral-900 border border-green-800/30 rounded-lg p-3 hover:border-green-700 transition-colors cursor-pointer"
                                onClick={() => toggleIdeaSelection(idea._id)}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div className="flex-1 min-w-0">
                                    <div className="text-sm font-medium text-white line-clamp-2 mb-1">
                                      {idea.title}
                                    </div>
                                    <div className="text-xs text-neutral-500">
                                      {new Date(
                                        idea.createdAt,
                                      ).toLocaleDateString()}
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    className="text-green-400 hover:text-green-300 flex-shrink-0"
                                    title="Add"
                                  >
                                    <svg
                                      className="w-5 h-5"
                                      fill="none"
                                      stroke="currentColor"
                                      viewBox="0 0 24 24"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M12 4v16m8-8H4"
                                      />
                                    </svg>
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Manual Mode: Selected Ideas Display (view mode) */}
          {spotlightMode === "manual" && !isEditing && (
            <div className="border-t border-green-800/30 pt-4">
              <h3 className="text-sm font-semibold text-white mb-3">
                Selected Ideas ({selectedIdeaIds.length})
              </h3>
              {selectedIdeaIds.length === 0 ? (
                <div className="bg-neutral-950 border border-green-800/50 rounded-lg p-6 text-center text-neutral-500 text-sm">
                  No ideas selected
                </div>
              ) : (
                <div className="space-y-2">
                  {getSelectedIdeas().map((idea, index) => (
                    <div
                      key={idea._id}
                      className="bg-neutral-950 border border-green-800/30 rounded-lg p-3 flex items-start gap-3"
                    >
                      <div className="text-sm font-medium text-green-400">
                        #{index + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-white">
                          {idea.title}
                        </div>
                        <div className="text-xs text-neutral-500 mt-1">
                          {new Date(idea.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        {isEditing && (
          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="submit"
              disabled={isSaving}
              className="w-full rounded-lg bg-green-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-green-500 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              {isSaving ? "Saving..." : "Save Changes"}
            </button>
            <button
              type="button"
              onClick={handleCancel}
              disabled={isSaving}
              className="w-full rounded-lg bg-neutral-800 px-6 py-3 font-semibold text-neutral-300 transition-colors hover:bg-neutral-700 sm:w-auto"
            >
              Cancel
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
