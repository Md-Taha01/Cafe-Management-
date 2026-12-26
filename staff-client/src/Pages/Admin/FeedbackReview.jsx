import { useCallback, useEffect, useState } from "react";

const API_URL = (
  import.meta.env.VITE_API_URL || "https://cafe-management-of7x.onrender.com"
).replace(/\/+$/, "");

function FeedbackReview({ onBack }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState("");
  const [deletingAll, setDeletingAll] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // ==========================================
  // AUTH HEADERS
  // ==========================================

  const getAuthHeaders = useCallback((headers = {}) => {
    const token =
      localStorage.getItem("token") ||
      localStorage.getItem("jwtToken") ||
      localStorage.getItem("accessToken");

    return {
      ...headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }, []);

  // ==========================================
  // FETCH REVIEWS
  // ==========================================

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/feedback`, {
        headers: getAuthHeaders(),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to load customer reviews."
        );
      }

      setReviews(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      console.error("Fetch reviews error:", err);
      setError(err.message || "Unable to load customer reviews.");
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  // ==========================================
  // DELETE SINGLE REVIEW
  // ==========================================

  const handleDeleteReview = async (review) => {
    if (!review?._id) {
      setError("Review ID is missing.");
      return;
    }

    const confirmed = window.confirm(
      `Delete the review submitted by ${
        review.name || "this customer"
      }?\n\nThis action cannot be undone.`
    );

    if (!confirmed) return;

    setDeletingId(review._id);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/api/feedback/${encodeURIComponent(review._id)}`,
        {
          method: "DELETE",
          headers: getAuthHeaders(),
        }
      );

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(result.message || "Failed to delete review.");
      }

      setReviews((current) =>
        current.filter((item) => item._id !== review._id)
      );

      setMessage("Customer review deleted successfully.");
    } catch (err) {
      console.error("Delete review error:", err);
      setError(err.message || "Unable to delete the review.");
    } finally {
      setDeletingId("");
    }
  };

  // ==========================================
  // DELETE ALL REVIEWS
  // ==========================================

  const handleDeleteAll = async () => {
    if (!reviews.length) return;

    const confirmed = window.confirm(
      `Permanently delete all ${reviews.length} customer reviews?\n\nThis action cannot be undone.`
    );

    if (!confirmed) return;

    setDeletingAll(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/api/feedback`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(
          result.message || "Failed to delete all reviews."
        );
      }

      setReviews([]);
      setMessage("All customer reviews have been deleted.");
    } catch (err) {
      console.error("Delete all reviews error:", err);
      setError(err.message || "Unable to delete all reviews.");
    } finally {
      setDeletingAll(false);
    }
  };

  // ==========================================
  // FORMAT DATE
  // ==========================================

  const formatDate = (value) => {
    if (!value) return "Date unavailable";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "Date unavailable";
    }

    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // ==========================================
  // RATING SUMMARY
  // ==========================================

  const averageRating = reviews.length
    ? (
        reviews.reduce(
          (total, review) => total + (Number(review.rating) || 0),
          0
        ) / reviews.length
      ).toFixed(1)
    : "0.0";

  // ==========================================
  // UI
  // ==========================================

  return (
    <div className="min-h-screen w-full bg-[#080F1A] px-4 py-6 text-[#FFF8F0] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1100px]">
        {/* HEADER */}

        <header className="mb-8 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to Admin Dashboard"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#293647] bg-[#0D1725] text-2xl text-[#FFBD45] transition hover:border-[#FFBD45] hover:bg-[#111D2C]"
          >
            ←
          </button>

          <div className="min-w-0 flex-1">
            <p className="text-xs font-extrabold tracking-[2px] text-[#FFBD45]">
              OWL'S CAFE · ADMIN
            </p>

            <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
              Reviews & Feedback
            </h1>

            <p className="mt-2 text-sm text-[#B8C0CC]">
              View and manage feedback submitted by your customers.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchReviews}
            disabled={loading || deletingAll}
            className="rounded-xl border border-[#293647] bg-[#111D2C] px-4 py-3 text-sm font-bold text-[#FFF8F0] transition hover:border-[#FFBD45] hover:text-[#FFD27A] disabled:cursor-not-allowed disabled:opacity-50"
          >
            ↻ Refresh
          </button>
        </header>

        {/* SUMMARY CARDS */}

        <section className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#293647] bg-[#0D1725] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-[#B8C0CC]">
                Total Reviews
              </p>

              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#111D2C] text-xl">
                💬
              </span>
            </div>

            <p className="mt-4 text-3xl font-extrabold text-[#FFBD45]">
              {reviews.length}
            </p>
          </div>

          <div className="rounded-2xl border border-[#293647] bg-[#0D1725] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-[#B8C0CC]">
                Average Rating
              </p>

              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#111D2C] text-xl text-[#FFBD45]">
                ★
              </span>
            </div>

            <p className="mt-4 text-3xl font-extrabold text-[#FFBD45]">
              {averageRating}
              <span className="ml-2 text-lg text-[#B8C0CC]">/ 5</span>
            </p>
          </div>
        </section>

        {/* ERROR */}

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300"
          >
            {error}
          </div>
        )}

        {/* SUCCESS */}

        {message && (
          <div
            role="status"
            className="mb-5 rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-300"
          >
            {message}
          </div>
        )}

        {/* REVIEW SECTION */}

        <section className="overflow-hidden rounded-2xl border border-[#293647] bg-[#0D1725]">
          <div className="flex flex-col gap-4 border-b border-[#293647] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <h2 className="text-lg font-extrabold sm:text-xl">
                Customer Reviews
              </h2>

              <p className="mt-1 text-sm text-[#B8C0CC]">
                All feedback received from the customer portal.
              </p>
            </div>

            <button
              type="button"
              onClick={handleDeleteAll}
              disabled={
                loading || deletingAll || reviews.length === 0
              }
              className="min-h-11 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm font-bold text-red-300 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {deletingAll ? "Deleting all..." : "🗑 Delete All Reviews"}
            </button>
          </div>

          {/* REVIEW LIST */}

          <div className="space-y-4 p-4 sm:p-6">
            {loading ? (
              <div className="py-14 text-center">
                <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-[#293647] border-t-[#FFBD45]" />

                <p className="text-sm text-[#B8C0CC]">
                  Loading customer reviews...
                </p>
              </div>
            ) : reviews.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#293647] bg-[#111D2C] px-5 py-14 text-center">
                <div className="text-4xl">💬</div>

                <h3 className="mt-4 text-lg font-bold">
                  No customer reviews
                </h3>

                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#B8C0CC]">
                  Customer feedback will appear here after customers submit
                  their reviews.
                </p>
              </div>
            ) : (
              reviews.map((review) => {
                const rating = Math.max(
                  0,
                  Math.min(5, Number(review.rating) || 0)
                );

                return (
                  <article
                    key={review._id}
                    className="rounded-2xl border border-[#293647] bg-[#111D2C] p-4 transition hover:border-[#3C5069] sm:p-5"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                      {/* CUSTOMER INITIAL */}

                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#293647] bg-[#0D1725] text-xl font-extrabold text-[#FFBD45]">
                        {(review.name || "C")
                          .trim()
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                      {/* REVIEW CONTENT */}

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                          <h3 className="break-words text-base font-extrabold text-[#FFF8F0]">
                            {review.name || "Anonymous"}
                          </h3>

                          <span className="text-xs text-[#B8C0CC]">
                            {formatDate(review.createdAt)}
                          </span>
                        </div>

                        {/* RATING */}

                        <div
                          className="mt-2 text-xl tracking-wider text-[#FFBD45]"
                          aria-label={`${rating} out of 5 stars`}
                        >
                          {"★".repeat(rating)}
                          <span className="text-[#425064]">
                            {"☆".repeat(5 - rating)}
                          </span>

                          <span className="ml-2 text-xs font-bold text-[#B8C0CC]">
                            {rating}/5
                          </span>
                        </div>

                        {/* FEEDBACK TEXT */}

                        <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-7 text-[#B8C0CC]">
                          {review.message ||
                            review.review ||
                            "No written feedback provided."}
                        </p>
                      </div>

                      {/* DELETE BUTTON */}

                      <button
                        type="button"
                        onClick={() => handleDeleteReview(review)}
                        disabled={
                          deletingId === review._id || deletingAll
                        }
                        className="min-h-10 shrink-0 rounded-xl border border-red-500/40 bg-red-500/5 px-4 py-2 text-sm font-bold text-red-300 transition hover:bg-red-500/15 disabled:cursor-not-allowed disabled:opacity-50 sm:self-start"
                      >
                        {deletingId === review._id
                          ? "Deleting..."
                          : "🗑 Delete"}
                      </button>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </section>

        {/* FOOTER */}

        <p className="mt-6 text-center text-xs text-[#B8C0CC]">
          Owl's Cafe · Customer Feedback Management
        </p>
      </div>
    </div>
  );
}

export default FeedbackReview;