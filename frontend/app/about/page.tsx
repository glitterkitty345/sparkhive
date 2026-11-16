import { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Sparkhive - Overview",
  description:
    "Learn about Sparkhive, our mission, and how we're building a collaborative platform for ideas.",
};

export default function AboutSparkhivePage() {
  return (
    <div className="space-y-6 sm:space-y-8">
      <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-primary mb-2 sm:mb-3">
        About Sparkhive
      </h1>
      <div className="prose prose-neutral max-w-none space-y-4 sm:space-y-6">
        <section>
          <p className="text-sm sm:text-base text-neutral-700 leading-relaxed">
            <strong>Which ideas deserve the next layer of attention?</strong>
            <br />
            Sparkhive exists to do something deceptively simple—and increasingly
            rare: to decide, together,{" "}
            <strong>what is worth thinking about next.</strong>
            <br />
            In a world where attention is endlessly fragmented and prematurely
            exhausted, Sparkhive was created to restore depth, patience, and care
            to the act of exploration itself.
          </p>
        </section>
        <section>
          <h2 className="text-2xl font-semibold text-primary mb-4">
            What Is Sparkhive?
          </h2>
          <p className="text-neutral-700 leading-relaxed">
            Sparkhive is a platform for collective inquiry.
            <br />
            Rather than optimizing for reach, speed, or consensus, Sparkhive is
            designed to concentrate attention—progressively and deliberately—on
            ideas that show genuine exploratory promise.
            <br />
            Ideas enter Sparkhive not as conclusions, but as invitations.
            <br />
            They are examined, compared, and explored side-by-side to understand
            where curiosity and insight naturally concentrate.
            <br />
          </p>
          <blockquote className="border-l-4 border-primary pl-4 italic text-primary/80 mt-4 mb-2 bg-primary/5 py-3 rounded-r-lg">
            &ldquo;These ideas are explored side-by-side to understand where
            curiosity and insight concentrate.&rdquo;
          </blockquote>
          <br />
          <p className="text-neutral-700 leading-relaxed">
            This comparative process is not about competition. It is about
            discernment.
          </p>
        </section>
        <section>
          <h2 className="text-2xl font-semibold text-primary mb-4">
            Why Sparkhive Exists
          </h2>
          <p className="text-neutral-700 leading-relaxed">
            Modern platforms excel at surfacing opinions, but struggle to
            sustain inquiry.
            <br />
            Ideas are rewarded for immediacy rather than depth, for performance
            rather than process. As a result, many of the most interesting
            questions are either rushed toward premature answers or left behind
            entirely.
            <br />
            Sparkhive exists to counter this pattern.
            <br />
            It creates a structured environment where ideas can earn additional
            layers of attention—not through popularity, but through sustained
            curiosity and exploratory potential.
            <br />
          </p>
          <blockquote className="border-l-4 border-primary pl-4 italic text-primary/80 mt-4 mb-2 bg-primary/5 py-3 rounded-r-lg">
            &ldquo;These ideas were selected for their ability to spark
            sustained curiosity and meaningful inquiry.&rdquo;
          </blockquote>
        </section>
        <section>
          <h2 className="text-2xl font-semibold text-primary mb-4">
            How Sparkhive Works (At a High Level)
          </h2>
          <p className="text-neutral-700 leading-relaxed">
            Sparkhive operates through <strong>Sparkhive Games</strong>—structured
            exploration rounds that guide how attention is allocated over time.
            <br />
            At each stage, ideas are assessed not for correctness, but for their
            ability to:
          </p>
          <ul className="list-disc pl-6 text-neutral-700 space-y-1 mt-3">
            <li>Invite further questioning</li>
            <li>Support meaningful exploration</li>
            <li>Sustain interest across diverse perspectives</li>
          </ul>
          <p className="text-neutral-700 leading-relaxed mt-4">
            Ideas that demonstrate this capacity advance.
          </p>
          <blockquote className="border-l-4 border-primary pl-4 italic text-primary/80 mt-4 mb-2 bg-primary/5 py-3 rounded-r-lg">
            &ldquo;This idea has been advanced to the next exploration round due
            to sustained interest and exploratory potential.&rdquo;
          </blockquote>
          <p className="text-neutral-700 leading-relaxed">
            Other ideas may rest, remain visible, or return later. Progress is
            not linear, and conclusions are never forced.
          </p>
        </section>
        <hr className="my-8 border-neutral-200" />
        <section>
          <h2 className="text-2xl font-semibold text-primary mb-4">
            Our Philosophy
          </h2>
          <p className="text-neutral-700 leading-relaxed">
            Sparkhive is built on a small set of core beliefs:
          </p>
          <ul className="list-disc pl-6 text-neutral-700 space-y-1 mt-3">
            <li>Attention is a finite and valuable resource</li>
            <li>Curiosity deepens when it is protected and structured</li>
            <li>Intelligence emerges through shared exploration</li>
            <li>Not every valuable idea resolves quickly—or at all</li>
          </ul>
          <p className="text-neutral-700 leading-relaxed mt-4">
            Sparkhive does not seek to eliminate uncertainty. It seeks to honor
            it.
          </p>
        </section>
        <section>
          <h2 className="text-2xl font-semibold text-primary mb-4">
            What Sparkhive Is Not
          </h2>
          <p className="text-neutral-700 leading-relaxed">
            Sparkhive is not social media. It is not a debate platform. It is not
            a feed optimized for speed or virality.
            <br />
            Sparkhive does not ask, &ldquo;What&apos;s trending?&rdquo; It asks,
            &ldquo;What deserves another layer of attention?&rdquo;
          </p>
        </section>
        <section>
          <h2 className="text-2xl font-semibold text-primary mb-4">
            Looking Forward
          </h2>
          <p className="text-neutral-700 leading-relaxed">
            Sparkhive is an evolving system.
            <br />
            Over time, Sparkhive Games will deepen, new exploration formats will
            emerge, and participation will expand. But the central question will
            remain unchanged:
            <br />
            Which ideas deserve the next layer of attention?
            <br />
            That question—asked carefully and collectively—is the foundation on
            which Sparkhive is built.
          </p>
        </section>
        <section>
          <h2 className="text-2xl font-semibold text-primary mb-4">
            An Invitation
          </h2>
          <p className="text-neutral-700 leading-relaxed">
            Sparkhive is for those willing to stay with ideas longer than usual.
            For those who value exploration over answers, and process over
            performance.
            <br />
            If you believe that how we choose what to explore matters— you are
            already aligned with Sparkhive.
          </p>
        </section>
      </div>
    </div>
  );
}
