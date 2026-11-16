import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Idea Lifecycle - About Sparkhive",
  description:
    "Learn how ideas move through Sparkhive, from entry to exploration, concentration, advancement, dormancy, and return.",
};

export default function IdeaLifecyclePage() {
  return (
    <div className="space-y-8">
      <h1 className="text-3xl sm:text-4xl font-bold text-primary mb-3">
        Idea Lifecycle
      </h1>
      <div className="prose prose-neutral max-w-none space-y-6">
        <section>
          <h2 className="text-xl font-semibold text-primary mb-4">
            How ideas move through Sparkhive
          </h2>
          <p className="text-neutral-700 leading-relaxed">
            In Sparkhive, ideas are not treated as products to be optimized or
            problems to be solved. They are treated as living inquiries—capable
            of evolving, pausing, resurfacing, or remaining unresolved.
            <br />
            The Idea Lifecycle exists to describe how attention moves, not to
            prescribe outcomes.
          </p>
        </section>
        <hr className="my-8 border-neutral-200" />
        <section>
          <h2 className="text-2xl font-semibold text-primary mb-4">
            Entry: Ideas as Invitations
          </h2>
          <p className="text-neutral-700 leading-relaxed">
            Ideas enter Sparkhive as invitations to explore. They may arrive as:
          </p>
          <ul className="list-disc pl-6 text-neutral-700 space-y-1 mt-3">
            <li>Questions</li>
            <li>Hypotheses</li>
            <li>Observations</li>
            <li>Open tensions or paradoxes</li>
          </ul>
          <p className="text-neutral-700 leading-relaxed mt-4">
            At entry, ideas are not judged for correctness or completeness. They
            are considered for a simpler criterion:
            <br />
            <strong>Does this idea invite meaningful exploration?</strong>
            <br />
            Only ideas that show early signs of curiosity and inquiry move into
            Sparkhive Games.
          </p>
        </section>
        <hr className="my-8 border-neutral-200" />
        <section>
          <h2 className="text-2xl font-semibold text-primary mb-4">
            Exploration: Shared Attention
          </h2>
          <p className="text-neutral-700 leading-relaxed">
            Once inside a Sparkhive Game, ideas are explored collaboratively. They
            are examined side-by-side, allowed to branch, and revisited over
            time.
          </p>
          <blockquote className="border-l-4 border-primary pl-4 italic text-primary/80 mt-4 mb-2 bg-primary/5 py-3 rounded-r-lg">
            &ldquo;These ideas are explored side-by-side to understand where
            curiosity and insight concentrate.&rdquo;
          </blockquote>
          <p className="text-neutral-700 leading-relaxed">
            Exploration is paced intentionally. Participants are encouraged to
            stay with questions rather than rush toward answers.
            <br />
            Some ideas deepen quickly. Others unfold slowly. Some reveal limits
            early. All of these outcomes are informative.
          </p>
        </section>
        <hr className="my-8 border-neutral-200" />
        <section>
          <h2 className="text-2xl font-semibold text-primary mb-4">
            Concentration: Where Curiosity Persists
          </h2>
          <p className="text-neutral-700 leading-relaxed">
            As exploration continues, attention naturally concentrates. Ideas
            that consistently invite engagement—across participants and over
            time—signal exploratory potential.
          </p>
          <blockquote className="border-l-4 border-primary pl-4 italic text-primary/80 mt-4 mb-2 bg-primary/5 py-3 rounded-r-lg">
            &ldquo;These ideas were selected for their ability to spark
            sustained curiosity and meaningful inquiry.&rdquo;
          </blockquote>
          <p className="text-neutral-700 leading-relaxed">
            This concentration is not enforced. It is observed.
            <br />
            Sparkhive does not decide what should matter. It notices what
            continues to matter.
          </p>
        </section>
        <hr className="my-8 border-neutral-200" />
        <section>
          <h2 className="text-2xl font-semibold text-primary mb-4">
            Advancement: Another Layer of Attention
          </h2>
          <p className="text-neutral-700 leading-relaxed">
            When an idea demonstrates sustained interest and the capacity to
            support further inquiry, it may advance.
          </p>
          <blockquote className="border-l-4 border-primary pl-4 italic text-primary/80 mt-4 mb-2 bg-primary/5 py-3 rounded-r-lg">
            &ldquo;This idea has been advanced to the next exploration round due
            to sustained interest and exploratory potential.&rdquo;
          </blockquote>
          <p className="text-neutral-700 leading-relaxed">
            Advancement grants the idea another layer of collective attention.
            It does not imply:
          </p>
          <ul className="list-disc pl-6 text-neutral-700 space-y-1 mt-3">
            <li>Validation</li>
            <li>Truth</li>
            <li>Completion</li>
          </ul>
          <p className="text-neutral-700 leading-relaxed mt-4">
            It simply reflects that exploration remains worthwhile.
          </p>
        </section>
        <hr className="my-8 border-neutral-200" />
        <section>
          <h2 className="text-2xl font-semibold text-primary mb-4">
            Dormancy: Rest Without Erasure
          </h2>
          <p className="text-neutral-700 leading-relaxed">
            Some ideas naturally enter dormancy. They may:
          </p>
          <ul className="list-disc pl-6 text-neutral-700 space-y-1 mt-3">
            <li>Reach a temporary plateau</li>
            <li>Lose collective momentum</li>
            <li>Require new context or perspectives</li>
          </ul>
          <p className="text-neutral-700 leading-relaxed mt-4">
            Dormancy is not failure. Ideas in Sparkhive are not discarded. They
            remain visible, traceable, and available for return.
            <br />
            Many ideas become more meaningful when revisited later.
          </p>
        </section>
        <hr className="my-8 border-neutral-200" />
        <section>
          <h2 className="text-2xl font-semibold text-primary mb-4">
            Return & Recontextualization
          </h2>
          <p className="text-neutral-700 leading-relaxed">
            Dormant ideas may resurface. New participants, new questions, or new
            contexts can restore relevance and curiosity. When they do, ideas
            may re-enter exploration—often in a transformed form.
            <br />
            The lifecycle is non-linear by design.
          </p>
        </section>
        <hr className="my-8 border-neutral-200" />
        <section>
          <h2 className="text-2xl font-semibold text-primary mb-4">
            No Forced Conclusions
          </h2>
          <p className="text-neutral-700 leading-relaxed">
            Sparkhive does not require ideas to conclude. Some inquiries remain
            open indefinitely. Some fragment into multiple directions. Some
            quietly inform other explorations without recognition.
            <br />
            This openness is intentional.
            <br />
            Not everything valuable resolves. Not everything valuable should.
          </p>
        </section>
        <hr className="my-8 border-neutral-200" />
        <section>
          <h2 className="text-2xl font-semibold text-primary mb-4">
            What the Lifecycle Protects
          </h2>
          <p className="text-neutral-700 leading-relaxed">
            The Idea Lifecycle exists to protect:
          </p>
          <ul className="list-disc pl-6 text-neutral-700 space-y-1 mt-3">
            <li>Early-stage curiosity</li>
            <li>Intellectual patience</li>
            <li>Signal over noise</li>
            <li>Exploration without performance pressure</li>
          </ul>
          <p className="text-neutral-700 leading-relaxed mt-4">
            It ensures that ideas are not rushed, erased, or prematurely
            judged—only attended to with care.
          </p>
        </section>
      </div>
    </div>
  );
}
