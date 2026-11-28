import { describe, expect, it } from "vitest";
import { advancedPracticeTracks } from "./advanced-practice-tests";
import { auditTracks, hasGenericFeedback, promptShape } from "./content-audit";
import { withBanks } from "./exercises";
import { practiceTestTracks } from "./practice-tests";

/*
 * Ratchet (Phase 10.0): the Phase 10 content waves rewrite template prompts and generic
 * feedback. These ceilings are the counts measured before the reform; they may only go down.
 * Lower them when a wave lands. Report: `node scripts/content-audit.mjs`.
 */
const MAX_TEMPLATE_PROMPTS = 894; // 10.0: 1220 · 10.3 wave A: 1010 · 10.5 wave B: 894
const MAX_GENERIC_FEEDBACK = 916; // 10.0: 1253 · 10.3: 1085 · 10.5: 916
const MAX_WEAK_ITEMS = 1216; // 10.0: 1622 · 10.3: 1406 · 10.5: 1216
/** Average characters shown after an answer (feedback, lesson, example, transfer). */
const MAX_FEEDBACK_CHARACTERS = 242; // 10.0: 396 · 10.3: 305 · 10.5: 242

describe("content audit heuristics", () => {
  it("ignores the stage-specific parts of a prompt", () => {
    expect(promptShape("Which sentence best summarises the earlier stage (Cohesion with purpose)?"))
      .toBe(promptShape("Which sentence best summarises the earlier stage (A focused paragraph)?"));
    expect(promptShape("Write 120 words")).toBe(promptShape("Write 150 words"));
    expect(promptShape("Choose the verb")).not.toBe(promptShape("Choose the noun"));
  });

  it("tells one explanation for every wrong option from a reason per option", () => {
    const options = ["went", "go", "gone", "going"];
    const generic = options.map((option, index) => index === 0 ? "Correct." : `“${option}” does not fit. Past simple for finished time.`);
    const specific = ["Correct.", "Present: the time is finished.", "Participle needs an auxiliary.", "-ing needs be."];
    expect(hasGenericFeedback({ options, correctIndex: 0, optionFeedback: generic })).toBe(true);
    expect(hasGenericFeedback({ options, correctIndex: 0, optionFeedback: specific })).toBe(false);
  });
});

describe("content audit ratchet", () => {
  const audit = auditTracks([
    // Audited as the cycle shows them: with their authored banks.
    { track: withBanks(practiceTestTracks.en), advanced: false },
    { track: withBanks(practiceTestTracks.ko), advanced: false },
    { track: advancedPracticeTracks.en, advanced: true },
    { track: advancedPracticeTracks.ko, advanced: true },
  ]);

  it("covers every stage of both languages", () => {
    expect(audit.totals.stages).toBe(300);
  });

  it("does not add template prompts, generic feedback or weak items", () => {
    expect(audit.totals.templatePrompts).toBeLessThanOrEqual(MAX_TEMPLATE_PROMPTS);
    expect(audit.totals.genericFeedback).toBeLessThanOrEqual(MAX_GENERIC_FEEDBACK);
    expect(audit.totals.weakItems).toBeLessThanOrEqual(MAX_WEAK_ITEMS);
  });

  it("does not lengthen the text shown after an answer", () => {
    expect(audit.totals.feedbackCharacters).toBeLessThanOrEqual(MAX_FEEDBACK_CHARACTERS);
  });
});
