# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Inferred from the explicit brief: standalone static HTML, CSS, and JavaScript with no server dependency. The page must open directly from disk and remain usable on mobile.

## Users

Primary users are first-year medical interns preparing from the provided cardiac and great-vessel surgery question bank. They use the trainer for short study sessions on a phone or laptop.

## Product Purpose

Turn the supplied 110-question source bank plus 50 closely related questions into a repeatable multiple-choice trainer, and add an adult-cardiology auscultation lab. Success means the learner can answer one question at a time, hear and compare named heart-sound patterns, see the decoded audio waveform, take a three-choice audio exam, track correct answers, and reset each session.

## Positioning

The trainer preserves the exact curriculum scope of the supplied bank while correcting incomplete or clearly erroneous source answers and adding a bounded set of relevant reinforcement questions.

## Operating Context

The trainer is a separate page-project beside the existing anesthesiology portal. It is used locally, often on a mobile screen, and must not require account setup, installation, or a network connection after the files are available.

## Capabilities and Constraints

- 160 questions total: 110 derived from the supplied PDF and 50 clearly marked additions.
- Exactly three answer choices per question and exactly one correct choice.
- Immediate correct/incorrect feedback and a running correct-answer counter.
- End state with a reset control that clears the counter and restarts the trainer.
- Mobile body and answer text must remain comfortably readable.
- A separate concise PDF answer sheet covers every question.
- A separate auscultation atlas covers the complete 21-pattern ACC Heart Songs curriculum plus normal and multivalvular BMD-HS examples.
- The auscultation exam uses 10 random recordings, exactly three choices, a running score, guided and audio-only modes, and a result reset.
- ACC and BMD-HS audio remains unmodified; source, rights basis, and dataset license stay visible.
- Clinical content is educational and does not replace current protocols or specialist judgment.

## Brand Commitments

Reuse the established anesthesiology portal's task structure and preserve the main trainer's dark Clinical Monitor identity. The auscultation page deliberately shares the CRRT ICU Course visual language: warm paper surfaces, olive structure and actions, rust emphasis, amber cautions, and thin warm-beige lines. It uses self-hosted Manrope for display text and self-hosted IBM Plex Sans for reading while keeping the cardiology-specific master-detail atlas, decoded audio waveform, chest-site map, semantic recognition blocks, and guided or audio-only exam.

## Evidence on Hand

- Source bank: `/Users/sannikov/Downloads/iMe Desktop/Test baz intern .pdf`.
- Incumbent visual reference: `/Users/sannikov/Downloads/iMe Desktop/anesthesiology-portal.html`.
- The source bank contains 110 numbered prompts, including incomplete and outdated answers that require correction before training use.

## Product Principles

- One decision at a time; the interface must disappear into the learning task.
- Correctness and concise explanation outrank fidelity to source mistakes.
- Current score and progress stay visible without crowding the question.
- Mobile readability is a release requirement.
- Source-derived and added questions remain distinguishable.

## Accessibility & Inclusion

Keyboard-operable controls, visible focus, semantic live feedback, reduced-motion support, and touch targets of at least 48 px. Mobile answer text should be at least 16 px.
