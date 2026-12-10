// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cycleRecords, type ItemRecord } from "@/domain/models/cycle-session";
import type { ExerciseItem } from "@/domain/models/exercise";
import { checkAnswer, isDraftReady, type Draft } from "@/domain/models/item-check";
import { cycleCopy } from "@/infrastructure/i18n/cycle-copy";
import { translations } from "@/infrastructure/i18n/translations";
import { ExerciseView } from "./ExerciseView";

vi.mock("@/application/i18n/I18nContext", () => ({ useI18n: () => ({ locale: "es", copy: translations.es }) }));
vi.mock("../LearningAudioPlayer", () => ({ LearningAudioPlayer: ({ label }: { label?: string }) => <button type="button">{label}</button> }));
vi.mock("@/infrastructure/audio/speech-recognition", () => ({ isSpeechRecognitionAvailable: () => false, startSpeechCapture: () => null }));

afterEach(cleanup);
const copy = cycleCopy.es;
const base = { language: "en" as const, skill: "grammar" as const, concepts: ["en:x"], level: 3 as const, prompt: { es: "Completa la frase" }, ladder: { rungs: [{ kind: "explain" as const, text: { es: "!" } }] } };

/** Renders one item with a Check button that grades the draft, like the session footer. */
function Harness({ item, removed = [], tried = [] }: { item: ExerciseItem; removed?: number[]; tried?: number[] }) {
  const record: ItemRecord = { ...cycleRecords({ stageId: "s", goal: 5, seed: 1, warmUp: [], input: null, contrast: null, guided: [item], apply: { task: { mode: "writing", prompt: "", instructions: "", checklist: [] }, scope: "short" }, estimatedSeconds: 60 })[0]!, tried };
  const [draft, setDraft] = useState<Draft | null>(null);
  const [result, setResult] = useState("");
  const check = () => { if (draft && isDraftReady(item, draft)) setResult(checkAnswer(item, draft).correct ? "correct" : "wrong"); };
  return (
    <>
      <h1 id="prompt">Prompt</h1>
      <ExerciseView record={record} draft={draft} onDraft={setDraft} onSubmit={check} locked={false} removed={removed} locale="es" copy={copy} stageId="s" labelId="prompt" onTranscript={() => {}} />
      <button type="button" onClick={check}>check</button>
      <output>{result}</output>
    </>
  );
}
const result = () => screen.getByRole("status").textContent;

describe("exercise kinds, operated without a pointer", () => {
  it("choice: native radios, with tried and narrowed options disabled", () => {
    const item: ExerciseItem = { ...base, id: "c", kind: "choice", answer: 2, options: ["live", "lived", "have lived", "am living"].map((text) => ({ text, reason: { es: text } })) };
    render(<Harness item={item} removed={[3]} tried={[0]} />);
    const radios = screen.getAllByRole("radio");
    expect(screen.getByRole("radiogroup", { name: "Prompt" })).toBeTruthy();
    expect(radios.map((radio) => (radio as HTMLInputElement).disabled)).toEqual([true, false, false, true]);
    fireEvent.click(radios[2]!);
    fireEvent.click(screen.getByRole("button", { name: "check" }));
    expect(result()).toBe("correct");
  });

  it("typed: Enter checks, but not while an IME is composing, and the field never autocorrects", () => {
    const item: ExerciseItem = { ...base, id: "t", kind: "cloze", answers: ["has lived"] };
    render(<Harness item={item} />);
    const field = screen.getByRole("textbox", { name: "Prompt" });
    expect(field.getAttribute("lang")).toBe("en");
    expect(field.getAttribute("spellcheck")).toBe("false");
    fireEvent.change(field, { target: { value: "has lived" } });
    fireEvent.keyDown(field, { key: "Enter", isComposing: true });
    expect(result()).toBe("");
    fireEvent.keyDown(field, { key: "Enter" });
    expect(result()).toBe("correct");
  });

  it("typed Korean: the on-screen keyboard composes blocks into the field", () => {
    const item: ExerciseItem = { ...base, language: "ko", id: "k", kind: "dictation", answers: ["한"] };
    render(<Harness item={item} />);
    const toggle = screen.getByRole("button", { name: copy.keyboard });
    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-pressed")).toBe("true");
    const keys = screen.getByRole("group", { name: copy.keyboard });
    for (const jamo of ["ㅎ", "ㅏ", "ㄴ"]) fireEvent.click(Array.from(keys.querySelectorAll("button")).find((button) => button.textContent === jamo)!);
    expect((screen.getByRole("textbox", { name: "Prompt" }) as HTMLInputElement).value).toBe("한");
    fireEvent.click(screen.getByRole("button", { name: copy.keyboardErase }));
    expect((screen.getByRole("textbox", { name: "Prompt" }) as HTMLInputElement).value).toBe("하");
  });

  it("order: tap blocks to place them, move them with buttons, no dragging", () => {
    const item: ExerciseItem = { ...base, id: "o", kind: "order", tokens: ["She", "has", "lived", "here"] };
    render(<Harness item={item} />);
    const bank = screen.getByRole("group", { name: "Prompt" });
    const block = (text: string) => Array.from(bank.querySelectorAll("button")).find((button) => button.textContent === text)!;
    for (const token of ["She", "lived", "has", "here"]) fireEvent.click(block(token));
    expect(block("She").getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "check" }));
    expect(result()).toBe("wrong");
    fireEvent.click(screen.getByRole("button", { name: `${copy.moveEarlier}: has` }));
    fireEvent.click(screen.getByRole("button", { name: "check" }));
    expect(result()).toBe("correct");
  });

  it("match: one labelled select per item", () => {
    const item: ExerciseItem = { ...base, id: "m", kind: "match", pairs: [["library", "biblioteca"], ["bookshop", "librería"]] };
    render(<Harness item={item} />);
    fireEvent.change(screen.getByRole("combobox", { name: /library/ }), { target: { value: "biblioteca" } });
    fireEvent.change(screen.getByRole("combobox", { name: /bookshop/ }), { target: { value: "librería" } });
    fireEvent.click(screen.getByRole("button", { name: "check" }));
    expect(result()).toBe("correct");
  });

  it("spot the error: toggle the word, type the correction, Enter checks", () => {
    const item: ExerciseItem = { ...base, id: "s", kind: "spot-error", tokens: ["She", "have", "lived", "here"], errorIndex: 1, correction: "has" };
    render(<Harness item={item} />);
    const word = screen.getByRole("button", { name: "have" });
    fireEvent.click(word);
    expect(word.getAttribute("aria-pressed")).toBe("true");
    const field = screen.getByRole("textbox", { name: copy.spotCorrection });
    fireEvent.change(field, { target: { value: "has" } });
    fireEvent.keyDown(field, { key: "Enter" });
    expect(result()).toBe("correct");
  });

  it("cloze: the gap is answered inside its sentence, sized for the answer (story 67)", () => {
    const item: ExerciseItem = { ...base, id: "z", kind: "cloze", source: "Return the books ___ 17:30.", answers: ["before", "by"] };
    render(<Harness item={item} />);
    const field = screen.getByRole("textbox", { name: "Prompt" }) as HTMLInputElement;
    const line = field.closest(".cloze-line")!;
    expect(line.textContent).toBe("Return the books  17:30.");
    expect(field.style.inlineSize).toBe("9ch");
    fireEvent.change(field, { target: { value: "before" } });
    fireEvent.keyDown(field, { key: "Enter" });
    expect(result()).toBe("correct");
  });

  it("spot the error: the words read as one sentence, and the solved line shows the fix in place (story 67)", () => {
    const item: ExerciseItem = { ...base, id: "s2", kind: "spot-error", tokens: ["She", "have", "lived", "here"], errorIndex: 1, correction: "has" };
    const record = cycleRecords({ stageId: "s", goal: 5, seed: 1, warmUp: [], input: null, contrast: null, guided: [item], apply: { task: { mode: "writing", prompt: "", instructions: "", checklist: [] }, scope: "short" }, estimatedSeconds: 60 })[0]!;
    const { container } = render(<ExerciseView record={record} draft={null} onDraft={() => {}} onSubmit={() => {}} locked removed={[]} locale="es" copy={copy} stageId="s" labelId="prompt" onTranscript={() => {}} />);
    expect(container.querySelector(".spot-line")?.textContent).toBe("Shehave haslivedhere");
    expect(container.querySelector(".spot-fix del")?.textContent).toBe("have");
    expect(container.querySelector(".spot-fix ins")?.textContent).toBe("has");
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  it("order: one empty slot per block still to place (story 67)", () => {
    const item: ExerciseItem = { ...base, id: "o2", kind: "order", tokens: ["She", "has", "lived", "here"] };
    const { container } = render(<Harness item={item} />);
    expect(container.querySelectorAll(".order-slot")).toHaveLength(4);
    fireEvent.click(Array.from(screen.getByRole("group", { name: "Prompt" }).querySelectorAll("button")).find((button) => button.textContent === "She")!);
    expect(container.querySelectorAll(".order-slot")).toHaveLength(3);
    expect(container.querySelectorAll(".order-slot[aria-hidden='true']")).toHaveLength(3);
  });

  it("dialogue: replies are radios on the current line", () => {
    const item: ExerciseItem = { ...base, id: "g", kind: "dialogue", nodes: [{ id: "a", speaker: "Clerk", line: "Can I help you?", choices: [
      { text: "Give me a form.", next: null, good: false, reason: { es: "Brusco." } },
      { text: "Could I have a form, please?", next: null, good: true, reason: { es: "Cortés." } },
    ] }] };
    render(<Harness item={item} />);
    expect(screen.getByText("Can I help you?")).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: /Could I have a form/ }));
    fireEvent.click(screen.getByRole("button", { name: "check" }));
    expect(result()).toBe("correct");
  });

  it("shadowing: without speech recognition the learner can mark it as self-assessed", () => {
    const item: ExerciseItem = { ...base, id: "h", kind: "shadow", model: "I would like to study engineering." };
    render(<Harness item={item} />);
    const self = screen.getByRole("button", { name: copy.shadowSelf });
    fireEvent.click(self);
    expect(self.getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "check" }));
    expect(result()).toBe("correct");
  });
});
