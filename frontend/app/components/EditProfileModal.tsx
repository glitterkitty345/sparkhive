"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { authAPI } from "@/lib/api/auth";
import { useAuth } from "@/app/hooks/useAuth";
import { useToast } from "@/app/components/Toast";
import { getErrorMessage, logError } from "@/lib/errors";

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function EditProfileModal({
  isOpen,
  onClose,
}: EditProfileModalProps) {
  const { user, updateUser } = useAuth();
  const { success, error: showError } = useToast();
  const [username, setUsername] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  useEffect(() => {
    if (isOpen && user) {
      setUsername(user.username || "");
      setError("");
    }
  }, [isOpen, user]);

  if (!isOpen || !mounted) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (!username.trim()) {
      setError("Username cannot be empty");
      return;
    }

    if (username === user.username) {
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const result = await authAPI.updateProfile({ username });

      if (result.status === 200) {
        const updatedUser = {
          ...user,
          username,
        };
        updateUser(updatedUser);
        success("Profile updated successfully!");
        onClose();
      } else {
        const message = result.message || "Failed to update profile";
        setError(message);
        showError(message);
      }
    } catch (err: unknown) {
      logError(err, "EditProfileModal:handleSubmit");
      const message = getErrorMessage(err);
      setError(message);
      showError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const hasChanges = user && username !== user.username;
  const isValid = username.trim().length > 0;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200 border border-neutral-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-neutral-100 flex items-center justify-between bg-white">
          <h2 className="text-xl font-bold text-neutral-800">Edit Profile</h2>
          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-neutral-600 transition-colors p-2 rounded-full hover:bg-neutral-100"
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

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6">
          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-600 text-sm font-medium border border-red-100">
              {error}
            </div>
          )}

          <div className="mb-6">
            <label
              htmlFor="username"
              className="block text-sm font-semibold text-neutral-700 mb-2"
            >
              Username
            </label>
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-neutral-300 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all placeholder:text-neutral-400 text-neutral-900"
              placeholder="Enter your username"
              autoFocus
              disabled={isLoading}
            />
            <p className="mt-2 text-xs text-neutral-500">
              This is how you will be identified across Sparkhive.
            </p>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="px-5 py-2.5 rounded-xl text-neutral-600 font-medium hover:bg-neutral-50 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!hasChanges || !isValid || isLoading}
              className="px-5 py-2.5 rounded-xl bg-primary text-white font-medium hover:bg-primary-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 relative min-w-[120px] justify-center"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"></div>
                  <span>Saving...</span>
                </>
              ) : (
                "Save Changes"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}