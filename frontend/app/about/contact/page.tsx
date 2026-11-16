import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact & Get Involved - About Sparkhive",
  description:
    "Get in touch with Sparkhive and learn how to get involved in our community.",
};

export default function ContactPage() {
  return (
    <div className="space-y-10">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl sm:text-4xl font-bold text-primary mb-3">
          Contact Us / Get Involved
        </h1>
        <p className="text-neutral-600 text-lg">Ways to reach Sparkhive</p>
        <p className="text-neutral-700 leading-relaxed text-base max-w-2xl mt-2">
          Sparkhive is intentionally focused. We value clarity of intent over
          volume of outreach. If you&apos;re reaching out, it&apos;s likely for
          one of the reasons below. Choose the path that fits, and we&apos;ll
          take it from there.
        </p>
      </div>

      {/* Email CTA Card */}
      <a
        href="mailto:hello@sparkhive.example"
        className="group block rounded-2xl bg-gradient-to-br from-primary to-emerald-600 p-px hover:shadow-xl hover:shadow-primary/20 transition-all duration-300"
      >
        <div className="rounded-2xl bg-white px-6 py-5 sm:px-8 sm:py-6 flex items-center gap-5">
          <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20 transition-colors">
            <svg
              className="w-7 h-7 text-primary"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75"
              />
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-neutral-500 mb-0.5">Send us an email</p>
            <p className="text-lg font-semibold text-primary group-hover:underline truncate">
              hello@sparkhive.example
            </p>
          </div>
          <svg
            className="w-5 h-5 text-neutral-400 group-hover:text-primary group-hover:translate-x-1 transition-all flex-shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
            />
          </svg>
        </div>
      </a>

      {/* Reasons to Reach Out */}
      <div>
        <h2 className="text-xl font-bold text-primary mb-5">
          Reasons to Reach Out
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Card 1 */}
          <div className="rounded-xl border border-neutral-200 bg-white p-6 hover:border-primary/30 hover:shadow-md transition-all duration-200">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
                <svg
                  className="w-5 h-5 text-blue-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z"
                  />
                </svg>
              </div>
              <h3 className="text-base font-semibold text-primary">
                General Inquiries
              </h3>
            </div>
            <p className="text-neutral-600 text-sm leading-relaxed mb-2">
              If you have a question about Sparkhive, how it works, or whether
              it&apos;s the right space for you.
            </p>
            <p className="text-neutral-600 text-sm leading-relaxed">
              Please be patient with responses. Sparkhive prioritizes depth of
              work over speed of correspondence.
            </p>
          </div>

          {/* Card 2 */}
          <div className="rounded-xl border border-neutral-200 bg-white p-6 hover:border-primary/30 hover:shadow-md transition-all duration-200">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-lg bg-green-50 flex items-center justify-center flex-shrink-0">
                <svg
                  className="w-5 h-5 text-green-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
                  />
                </svg>
              </div>
              <h3 className="text-base font-semibold text-primary">
                Participation & Exploration
              </h3>
            </div>
            <p className="text-neutral-600 text-sm leading-relaxed mb-2">
              If you&apos;re interested in participating in Sparkhive, whether as
              an explorer, contributor, or steward, reach out with a brief note
              about what drew you in.
            </p>
            <p className="text-neutral-600 text-sm leading-relaxed">
              You don&apos;t need credentials or a proposal. Curiosity is
              sufficient.
            </p>
          </div>

          {/* Card 3 */}
          <div className="rounded-xl border border-neutral-200 bg-white p-6 hover:border-primary/30 hover:shadow-md transition-all duration-200">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-lg bg-amber-50 flex items-center justify-center flex-shrink-0">
                <svg
                  className="w-5 h-5 text-amber-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 18v-5.25m0 0a6.01 6.01 0 001.5-.189m-1.5.189a6.01 6.01 0 01-1.5-.189m3.75 7.478a12.06 12.06 0 01-4.5 0m3.75 2.383a14.406 14.406 0 01-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 10-7.517 0c.85.493 1.509 1.333 1.509 2.316V18"
                  />
                </svg>
              </div>
              <h3 className="text-base font-semibold text-primary">
                Ideas & Sparkhive Games
              </h3>
            </div>
            <p className="text-neutral-600 text-sm leading-relaxed mb-2">
              If you have an idea you believe may invite sustained curiosity and
              meaningful inquiry, you&apos;re welcome to share it.
            </p>
            <p className="text-neutral-600 text-sm leading-relaxed">
              Not all ideas will move forward immediately, and some may rest or
              evolve over time. That&apos;s part of the process.
            </p>
          </div>

          {/* Card 4 */}
          <div className="rounded-xl border border-neutral-200 bg-white p-6 hover:border-primary/30 hover:shadow-md transition-all duration-200">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-lg bg-purple-50 flex items-center justify-center flex-shrink-0">
                <svg
                  className="w-5 h-5 text-purple-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3H21m-3.75 3H21"
                  />
                </svg>
              </div>
              <h3 className="text-base font-semibold text-primary">
                Partnerships & Institutional Collaboration
              </h3>
            </div>
            <p className="text-neutral-600 text-sm leading-relaxed mb-2">
              If you represent an organization interested in supporting inquiry,
              without directing outcomes, you can reach out to begin a
              conversation.
            </p>
            <p className="text-neutral-600 text-sm leading-relaxed">
              Sparkhive partnerships are selective by design and aligned around
              protecting exploration, not extracting results.
            </p>
          </div>

          {/* Card 5 */}
          <div className="rounded-xl border border-neutral-200 bg-white p-6 hover:border-primary/30 hover:shadow-md transition-all duration-200">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-lg bg-rose-50 flex items-center justify-center flex-shrink-0">
                <svg
                  className="w-5 h-5 text-rose-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
                  />
                </svg>
              </div>
              <h3 className="text-base font-semibold text-primary">
                Stewardship, Governance, or Trust Concerns
              </h3>
            </div>
            <p className="text-neutral-600 text-sm leading-relaxed mb-2">
              If you have questions or concerns related to stewardship,
              governance, attribution, or community integrity, you can reach out
              directly.
            </p>
            <p className="text-neutral-600 text-sm leading-relaxed">
              Care, transparency, and trust matter here.
            </p>
          </div>

          {/* Card 6 */}
          <div className="rounded-xl border border-neutral-200 bg-white p-6 hover:border-primary/30 hover:shadow-md transition-all duration-200">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-lg bg-teal-50 flex items-center justify-center flex-shrink-0">
                <svg
                  className="w-5 h-5 text-teal-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
              </div>
              <h3 className="text-base font-semibold text-primary">
                Looking Ahead
              </h3>
            </div>
            <p className="text-neutral-600 text-sm leading-relaxed">
              As Sparkhive evolves, additional ways to get involved may emerge.
              For now, email is the simplest—and most intentional—entry point.
            </p>
          </div>
        </div>
      </div>

      {/* A Note on Outreach */}
      <div className="rounded-xl bg-neutral-50 border border-neutral-200 p-6 sm:p-8">
        <h2 className="text-lg font-bold text-primary mb-3">
          A Note on Outreach
        </h2>
        <p className="text-neutral-600 text-sm leading-relaxed mb-3">
          Sparkhive is not built for scale-first engagement. Thoughtful, specific
          messages are more helpful than broad pitches. If you&apos;re unsure
          how to frame your outreach, start with this question:
        </p>
        <blockquote className="border-l-4 border-primary pl-4 py-2 bg-primary/5 rounded-r-lg">
          <p className="text-primary/80 italic text-sm">
            Why does this inquiry deserve another layer of attention?
          </p>
        </blockquote>
      </div>
    </div>
  );
}
