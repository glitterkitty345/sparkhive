"use client";

import { useState } from "react";

const faqs = [
  {
    question: "What is Sparkhive?",
    answer: `Sparkhive is a platform for collective exploration. It is designed to concentrate attention on ideas that invite sustained curiosity and meaningful inquiry, rather than speed, popularity, or conclusions.\nSparkhive helps groups decide which ideas deserve the next layer of attention—and then creates the conditions for those ideas to be explored carefully over time.`,
  },
  {
    question: "What are Sparkhive Games?",
    answer: `Sparkhive Games are structured exploration rounds.\nThey guide how attention is focused, paced, and deepened across a small set of ideas at a time. Games are not competitions and do not produce winners. They exist to observe where curiosity and insight naturally concentrate when ideas are explored side-by-side.`,
  },
  {
    question: "How are ideas selected for Sparkhive Games?",
    answer: `Ideas are selected based on their exploratory potential, not their correctness or popularity.\nIdeas that spark sustained curiosity, generate thoughtful engagement, and invite further inquiry are more likely to advance.\n"These ideas were selected for their ability to spark sustained curiosity and meaningful inquiry."`,
  },
  {
    question: "What does it mean when an idea advances?",
    answer: `Advancement means an idea has earned another layer of collective attention.\nIt does not mean the idea is correct, endorsed, finished, or agreed upon. Advancement simply signals that continued exploration appears meaningful.\n"This idea has been advanced to the next exploration round due to sustained interest and exploratory potential."`,
  },
  {
    question: "Do ideas ever 'end' or get resolved?",
    answer: `Not always.\nSome ideas evolve toward clearer understanding. Others remain open, fragment into new directions, or enter dormancy. Sparkhive does not force conclusions. Unresolved inquiry is considered a valid—and often valuable—outcome.`,
  },
  {
    question: "Who can participate in Sparkhive?",
    answer: `Anyone willing to engage in good faith.\nParticipation does not require credentials, expertise, or constant contribution. Sparkhive values curiosity, care, and thoughtful engagement over volume or authority.\nRoles are fluid and situational, not hierarchical.`,
  },
  {
    question: "Is Sparkhive a debate platform?",
    answer: `No.\nSparkhive is not designed for adversarial debate or persuasion. Ideas are explored side-by-side, not head-to-head. Disagreement is welcome when it deepens inquiry, but dominance and performance are discouraged.`,
  },
  {
    question: "How is Sparkhive different from social media or forums?",
    answer: `Most platforms optimize for speed, reach, and engagement.\nSparkhive optimizes for:\n- Depth over virality\n- Inquiry over answers\n- Process over performance\nAttention is intentionally limited and structured to prevent fragmentation and noise.`,
  },
  {
    question: "Who decides what happens on Sparkhive?",
    answer: `Sparkhive is stewarded, not ruled.\nStewards help protect the integrity of exploration, clarify process, and intervene when inquiry is distorted. They do not decide outcomes, enforce conclusions, or advance ideas based on preference.`,
  },
  {
    question: "Do partners or sponsors influence which ideas advance?",
    answer: `No.\nPartners may support exploration, but they do not control framing, advancement, or outcomes. Sparkhive maintains a clear boundary between supporting inquiry and directing inquiry.`,
  },
  {
    question: "Who owns the ideas shared on Sparkhive?",
    answer: `Sparkhive does not claim ownership over ideas or contributions.\nParticipants retain their intellectual rights. Sparkhive preserves attribution and idea lineage within the platform but does not enclose or extract ownership.\nAny use beyond Sparkhive requires explicit agreement.`,
  },
  {
    question: "Is Sparkhive trying to produce solutions, products, or research?",
    answer: `Sparkhive is designed to support exploration first.\nWhile insights may eventually inform research, policy, or action elsewhere, Sparkhive itself does not promise outputs. Its role is to protect the early and middle stages of inquiry where understanding is still forming.`,
  },
  {
    question: "Is Sparkhive finished, or still evolving?",
    answer: `Sparkhive is intentionally evolving.\nStructures, Games, and participation models will deepen over time, but the core question will remain unchanged:\nWhich ideas deserve the next layer of attention?`,
  },
  {
    question: "How do I get started?",
    answer: `Start by reading, observing, and following your curiosity.\nParticipation begins with attention. Contribution follows when something genuinely invites you in.`,
  },
];

function Chevron({ open }: { open: boolean }) {
  return (
    <span
      className="inline-block transition-transform duration-200 text-primary"
      style={{ transform: open ? "rotate(0deg)" : "rotate(-90deg)" }}
    >
      ▼
    </span>
  );
}

export default function FAQPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl sm:text-4xl font-bold text-primary mb-3">
          Frequently Asked Questions
        </h1>
        <p className="text-neutral-600 text-lg">
          Understanding how Sparkhive works
        </p>
      </div>

      <div className="prose prose-neutral max-w-none">
        <ul className="divide-y divide-neutral-200">
          {faqs.map((faq, idx) => (
            <li key={faq.question} className="py-4">
              <button
                className="w-full flex items-center justify-between text-left text-primary text-lg font-semibold focus:outline-none hover:text-green-600 transition-colors"
                onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
                aria-expanded={openIndex === idx}
                aria-controls={`faq-answer-${idx}`}
              >
                <span>{faq.question}</span>
                <Chevron open={openIndex === idx} />
              </button>
              {openIndex === idx && (
                <div
                  id={`faq-answer-${idx}`}
                  className="mt-3 text-neutral-700 text-base border-l-2 border-primary pl-4 bg-primary/5 py-3 rounded-r-lg"
                >
                  {faq.answer.split("\n").map((line, i) => (
                    <p key={i} className="mb-2 last:mb-0">
                      {line}
                    </p>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
