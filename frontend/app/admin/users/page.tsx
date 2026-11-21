"use client";

import { useState, useEffect, useCallback } from "react";
import { adminAPI } from "@/lib/api/admin";
import { User } from "@/lib/api/auth";
import { useToast } from "@/app/components/Toast";

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const toast = useToast();

  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    try {
      const filter =
        statusFilter === "all" ? undefined : { approvalStatus: statusFilter };
      const data = await adminAPI.getUsers(filter);
      setUsers(data);
    } catch (error) {
      console.error("Failed to fetch users:", error);
      toast.error("Failed to load users");
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter, toast]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleApprove = async (userId: string) => {
    try {
      await adminAPI.approveUser(userId);
      toast.success("User approved successfully");
      const userIdToUse = userId;
      setUsers(
        users.map((u) =>
          u._id === userIdToUse || u.id === userIdToUse
            ? { ...u, approvalStatus: "approved" }
            : u,
        ),
      );
    } catch (error) {
      console.error("Failed to approve user:", error);
      toast.error("Failed to approve user");
    }
  };

  const handleDeny = async (userId: string) => {
    if (!confirm("Are you sure you want to deny this user?")) return;
    try {
      await adminAPI.denyUser(userId);
      toast.success("User denied successfully");
      const userIdToUse = userId;
      setUsers(
        users.map((u) =>
          u._id === userIdToUse || u.id === userIdToUse
            ? { ...u, approvalStatus: "denied" }
            : u,
        ),
      );
    } catch (error) {
      console.error("Failed to deny user:", error);
      toast.error("Failed to deny user");
    }
  };

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case "approved":
        return (
          <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-900/50 text-green-300 border border-green-800">
            Approved
          </span>
        );
      case "denied":
        return (
          <span className="px-2 py-1 text-xs font-semibold rounded-full bg-red-900/50 text-red-300 border border-red-800">
            Denied
          </span>
        );
      case "pending":
        return (
          <span className="px-2 py-1 text-xs font-semibold rounded-full bg-yellow-900/50 text-yellow-300 border border-yellow-800">
            Pending
          </span>
        );
      default:
        return (
          <span className="px-2 py-1 text-xs font-semibold rounded-full bg-neutral-800 text-neutral-400">
            Unknown
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-white">User Management</h1>

        <div className="w-full sm:w-auto">
          <div className="flex w-full gap-1 overflow-x-auto rounded-lg border border-green-800/50 bg-neutral-900 p-1 sm:w-auto">
            {["all", "pending", "approved", "denied"].map((filter) => (
              <button
                key={filter}
                onClick={() => setStatusFilter(filter)}
                className={`whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition-all sm:px-4 ${
                  statusFilter === filter
                    ? "bg-green-700 text-white shadow-lg"
                    : "text-neutral-400 hover:bg-neutral-800 hover:text-white"
                }`}
              >
                {filter.charAt(0).toUpperCase() + filter.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-neutral-900 rounded-2xl border border-green-800 overflow-hidden shadow-xl">
        {isLoading ? (
          <div className="p-8 text-center">
            <div className="w-8 h-8 border-2 border-green-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
            <p className="text-neutral-500">Loading users...</p>
          </div>
        ) : users.length === 0 ? (
          <div className="p-12 text-center text-neutral-500">
            <p>No users found matching the selected filter.</p>
          </div>
        ) : (
          <>
            <div className="divide-y divide-green-900/30 md:hidden">
              {users.map((user) => {
                const userId = user._id || user.id;
                return (
                  <div key={userId} className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex items-center gap-3">
                        <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full border border-green-800 bg-green-900/50 font-bold text-green-400">
                          {user.username.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-neutral-200">
                            {user.username}
                          </p>
                          <p className="truncate text-sm text-neutral-400">
                            {user.email}
                          </p>
                        </div>
                      </div>
                      {getStatusBadge(user.approvalStatus || "pending")}
                    </div>

                    <div className="text-sm text-neutral-400">
                      Role: <span className="capitalize">{user.role || "user"}</span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {user.approvalStatus === "pending" && (
                        <>
                          <button
                            onClick={() => handleApprove(userId)}
                            className="rounded-lg border border-green-800/50 px-3 py-1.5 text-xs font-medium text-green-400 transition-colors hover:bg-green-900/50"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleDeny(userId)}
                            className="rounded-lg border border-red-800/50 px-3 py-1.5 text-xs font-medium text-red-400 transition-colors hover:bg-red-900/50"
                          >
                            Deny
                          </button>
                        </>
                      )}
                      {user.approvalStatus === "approved" && (
                        <button
                          onClick={() => handleDeny(userId)}
                          className="rounded-lg border border-red-800/50 px-3 py-1.5 text-xs font-medium text-red-400 transition-colors hover:bg-red-900/50"
                        >
                          Revoke
                        </button>
                      )}
                      {user.approvalStatus === "denied" && (
                        <button
                          onClick={() => handleApprove(userId)}
                          className="rounded-lg border border-green-800/50 px-3 py-1.5 text-xs font-medium text-green-400 transition-colors hover:bg-green-900/50"
                        >
                          Restore
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left">
                <thead className="bg-neutral-950/50 text-neutral-400 text-sm uppercase border-b border-green-800/50">
                  <tr>
                    <th className="px-6 py-4 font-semibold">User</th>
                    <th className="px-6 py-4 font-semibold">Email</th>
                    <th className="px-6 py-4 font-semibold">Role</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                    <th className="px-6 py-4 font-semibold text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-green-900/30">
                  {users.map((user) => {
                    const userId = user._id || user.id;
                    return (
                      <tr
                        key={userId}
                        className="hover:bg-neutral-800/50 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-green-900/50 flex items-center justify-center text-green-400 font-bold border border-green-800">
                              {user.username.charAt(0).toUpperCase()}
                            </div>
                            <span className="font-medium text-neutral-200">
                              {user.username}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-neutral-400">
                          {user.email}
                        </td>
                        <td className="px-6 py-4 text-neutral-400 capitalize">
                          {user.role || "user"}
                        </td>
                        <td className="px-6 py-4">
                          {getStatusBadge(user.approvalStatus || "pending")}
                        </td>
                        <td className="px-6 py-4 text-right">
                          {user.approvalStatus === "pending" && (
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => handleApprove(userId)}
                                className="p-1.5 text-green-400 hover:bg-green-900/50 rounded-lg transition-colors"
                                title="Approve"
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
                                    d="M5 13l4 4L19 7"
                                  />
                                </svg>
                              </button>
                              <button
                                onClick={() => handleDeny(userId)}
                                className="p-1.5 text-red-400 hover:bg-red-900/50 rounded-lg transition-colors"
                                title="Deny"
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
                          )}
                          {user.approvalStatus === "approved" && (
                            <button
                              onClick={() => handleDeny(userId)}
                              className="text-xs text-red-400 hover:underline"
                            >
                              Revoke
                            </button>
                          )}
                          {user.approvalStatus === "denied" && (
                            <button
                              onClick={() => handleApprove(userId)}
                              className="text-xs text-green-400 hover:underline"
                            >
                              Restore
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
