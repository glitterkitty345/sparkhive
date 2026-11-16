import { Metadata } from "next";

export const metadata: Metadata = {
  title: "What Sparkhive Is Not & Where It's Going - About Sparkhive",
  description:
    "Clarity through restraint. Understand the boundaries and direction of Sparkhive.",
};

export default function VisionPage() {
  return (
    <div className="space-y-8">
      <h1 className="text-3xl sm:text-4xl font-bold text-primary mb-3">
        What Sparkhive Is Not & Where It&apos;s Going
      </h1>
      <div className="prose prose-neutral max-w-none space-y-6">
        <section>
          <h2 className="text-xl font-semibold text-primary mb-4">
            Clarity through restraint
          </h2>
          <p className="text-neutral-700 leading-relaxed">
            Sparkhive is defined as much by what it refuses to be as by what it is
            becoming.
            <br />
            This page exists to remove ambiguity—to help participants, partners,
            and observers understand the boundaries that protect Sparkhive, and
            the direction in which it is intentionally evolving.
          </p>
        </section>
        <hr className="my-8 border-neutral-200" />
        <section>
          <h2 className="text-2xl font-semibold text-primary mb-4">
            What Sparkhive Is Not
          </h2>
          <p className="text-neutral-700 leading-relaxed">
            Sparkhive is not designed to optimize for scale, speed, or certainty.
            <br />
            It is not:
          </p>
          <ul className="list-disc pl-6 text-neutral-700 space-y-1 mt-3">
            <li>Social media or a content feed</li>
            <li>A debate arena or adversarial forum</li>
            <li>A think tank with predetermined outputs</li>
            <li>A marketplace of opinions</li>
            <li>A system for producing consensus on demand</li>
          </ul>
          <p className="text-neutral-700 leading-relaxed mt-4">
            Sparkhive does not reward being loud, fast, or definitive.
            <br />
            It does not ask, <em>&ldquo;Who is right?&rdquo;</em>
            <br />
            It asks, <strong>&ldquo;What is worth staying with?&rdquo;</strong>
          </p>
        </section>
        <hr className="my-8 border-neutral-200" />
        <section>
          <h2 className="text-2xl font-semibold text-primary mb-4">
            What Sparkhive Refuses to Do
          </h2>
          <p className="text-neutral-700 leading-relaxed">
            Sparkhive deliberately refuses to:
          </p>
          <ul className="list-disc pl-6 text-neutral-700 space-y-1 mt-3">
            <li>Rush ideas toward conclusions</li>
            <li>Collapse inquiry into performance</li>
            <li>Allow incentives to distort attention</li>
            <li>Let partners or institutions steer outcomes</li>
            <li>Treat exploration as a means to an external end</li>
          </ul>
          <p className="text-neutral-700 leading-relaxed mt-4">
            These refusals are not limitations.
            <br />
            They are the conditions that make Sparkhive possible.
          </p>
        </section>
        <hr className="my-8 border-neutral-200" />
        <section>
          <h2 className="text-2xl font-semibold text-primary mb-4">
            What Sparkhive Is Becoming
          </h2>
          <p className="text-neutral-700 leading-relaxed">
            Sparkhive is an evolving system, not a finished product.
            <br />
            Over time, Sparkhive will:
          </p>
          <ul className="list-disc pl-6 text-neutral-700 space-y-1 mt-3">
            <li>Develop deeper and more varied Sparkhive Games</li>
            <li>Support longer-lived and more layered explorations</li>
            <li>Improve how signal is observed and preserved</li>
            <li>Expand participation without sacrificing depth</li>
          </ul>
          <p className="text-neutral-700 leading-relaxed mt-4">
            Growth in Sparkhive is measured not by volume, but by{" "}
            <strong>the quality and durability of inquiry</strong>.
          </p>
        </section>
        <hr className="my-8 border-neutral-200" />
        <section>
          <h2 className="text-2xl font-semibold text-primary mb-4">
            What Will Not Change
          </h2>
          <p className="text-neutral-700 leading-relaxed">
            As Sparkhive evolves, several commitments remain fixed:
          </p>
          <ul className="list-disc pl-6 text-neutral-700 space-y-1 mt-3">
            <li>Exploration comes before outcomes</li>
            <li>Attention is intentional and finite</li>
            <li>Advancement reflects curiosity, not correctness</li>
            <li>Inquiry is collective, not owned</li>
            <li>Not everything valuable resolves</li>
          </ul>
          <p className="text-neutral-700 leading-relaxed mt-4">
            These principles are structural.
            <br />
            They are not subject to optimization.
          </p>
        </section>
        <hr className="my-8 border-neutral-200" />
        <section>
          <h2 className="text-2xl font-semibold text-primary mb-4">
            The Long-Term
          </h2>
          <p className="text-neutral-700 leading-relaxed">
            Sparkhive is built for time.
            <br />
            Some ideas may take months or years to unfold.
            <br />
            Some may never conclude.
            <br />
            Some may quietly shape other inquiries without recognition.
            <br />
            This is not inefficiency—it is fidelity to how understanding
            actually forms.
          </p>
        </section>
        <hr className="my-8 border-neutral-200" />
        <section>
          <h2 className="text-2xl font-semibold text-primary mb-4">
            A Closing Orientation
          </h2>
          <p className="text-neutral-700 leading-relaxed">
            Sparkhive exists to answer a single question—again and again:
          </p>
          <blockquote className="border-l-4 border-primary pl-4 italic text-primary/80 mt-4 mb-2 bg-primary/5 py-3 rounded-r-lg">
            Which ideas deserve the next layer of attention?
          </blockquote>
          <p className="text-neutral-700 leading-relaxed">
            Everything else—the Games, the roles, the lifecycle, the
            partnerships, the governance—exists to protect the integrity of that
            question.
            <br />
            If you are willing to sit with ideas longer than usual,
            <br />
            to value exploration over answers,
            <br />
            and to treat attention as something worth caring for—
            <br />
            you are already aligned with Sparkhive.
          </p>
        </section>
      </div>
    </div>
  );
}
