// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cycleRecords, type ItemRecord } from "@/domain/models/cycle-session";
import type { ExerciseItem } from "@/domain/models/exercise";
import type { ItemCheck } from "@/domain/models/item-check";
import { answerItem, startItem } from "@/domain/models/socratic";
import { cycleCopy } from "@/infrastructure/i18n/cycle-copy";
import { ItemCoach } from "./ItemCoach";

const speak = vi.fn();
const prepare = vi.fn();
vi.mock("@/application/controllers/useQuickSpeech", () => ({ useQuickSpeech: () => ({ speak, prepare, available: true }) }));
afterEach(() => { cleanup(); speak.mockReset(); });

const ladder = { rungs: [{ kind: "question" as const, text: { es: "¿La frase obliga o permite?" } }, { kind: "explain" as const, text: { es: "Un modal nunca lleva -s." } }] };
const base = { language: "en" as const, skill: "grammar" as const, concepts: ["en:obligation"], level: 1 as const, prompt: { es: "Encuentra el error" }, ladder };
const spot: ExerciseItem = { ...base, id: "s", kind: "spot-error", tokens: ["Students", "musts", "show", "their", "card."], errorIndex: 1, correction: "must" };
const choice: ExerciseItem = { ...base, id: "c", kind: "choice", answer: 0, options: [{ text: "must", reason: { es: "El aviso exige el carné." } }, { text: "may", reason: { es: "«May» solo permite." } }] };

function recordOf(item: ExerciseItem, answers: boolean[], last: ItemCheck | null = null, wrong: string[] = []): ItemRecord {
  const record = cycleRecords({ stageId: "s", goal: 5, seed: 1, warmUp: [], input: null, contrast: null, guided: [item], apply: { task: { mode: "writing", prompt: "", instructions: "", checklist: [] }, scope: "short" }, estimatedSeconds: 60 })[0]!;
  return { ...record, progress: answers.reduce((progress, correct) => answerItem(item, progress, correct), startItem()), last, wrong };
}
const coach = (record: ItemRecord, missed: Parameters<typeof ItemCoach>[0]["missed"] = null) =>
  render(<ItemCoach record={record} locale="es" copy={cycleCopy.es} missed={missed} onWhy={() => {}} />);

describe("item coach (story 67)", () => {
  it("gives a guiding question after the first miss, without the answer or the method", () => {
    coach(recordOf(spot, [false]));
    expect(screen.getByText("¿La frase obliga o permite?")).toBeTruthy();
    expect(screen.queryByText("Cómo hacerlo")).toBeNull();
    expect(document.body.textContent).not.toContain("must show");
  });

  it("adds the method of the activity to the explanation", () => {
    coach(recordOf(spot, [false, false]));
    expect(screen.getByText("Un modal nunca lleva -s.")).toBeTruthy();
    expect(screen.getByText("Cómo hacerlo")).toBeTruthy();
    expect(screen.getByText("Corrige solo esa palabra; el resto queda igual.")).toBeTruthy();
    expect(document.querySelector('[data-coach="solution"]')).toBeNull();
  });

  it("shows how to fix it after a miss past the explanation: the words to change, the form, the rule", () => {
    coach(recordOf(spot, [false, false, false]), { kind: "spot", index: 4, text: "cards." });
    const panel = document.querySelector<HTMLElement>('[data-coach="solution"]')!;
    expect(within(panel).getByText("Cómo se corrige")).toBeTruthy();
    expect([...panel.querySelectorAll("del")].map((node) => node.textContent)).toEqual(["musts", "cards."]);
    expect([...panel.querySelectorAll("mark")].map((node) => node.textContent)).toEqual(["must"]);
    expect(panel.querySelector(".cycle-form")?.textContent).toBe("Students must show their card.");
    expect(within(panel).getByText("«musts» se cambia por «must».")).toBeTruthy();
    expect(within(panel).getByText("Un modal nunca lleva -s.")).toBeTruthy();
    expect(within(panel).getByText("Ahora escríbela o elígela tú para seguir.")).toBeTruthy();
    fireEvent.click(within(panel).getByRole("button", { name: /Escúchalo/ }));
    expect(speak).toHaveBeenCalledWith("Students must show their card.");
  });

  it("always shows why after a correct answer, with the form and the rule outside the lesson", () => {
    coach(recordOf(spot, [true]));
    const panel = document.querySelector<HTMLElement>('[data-coach="why"]')!;
    expect(panel.querySelector("details")).toBeNull();
    expect(panel.querySelector(".cycle-form mark")?.textContent).toBe("must");
    expect(panel.querySelector(".cycle-why-line")?.textContent).toBe("Por qué: Un modal nunca lleva -s.");
  });

  it("uses the chosen option's own reason, and keeps the rule under See more", () => {
    coach(recordOf(choice, [true], { correct: true, notes: [], reason: { es: "El aviso exige el carné." } }));
    const panel = document.querySelector<HTMLElement>('[data-coach="why"]')!;
    expect(panel.querySelector(".cycle-why-line")?.textContent).toBe("Por qué: El aviso exige el carné.");
    expect(panel.querySelector(".cycle-form")).toBeNull();
    expect(within(panel).getByText("Ver más")).toBeTruthy();
    expect(panel.querySelector("details dd")?.textContent).toBe("Un modal nunca lleva -s.");
  });

  it("strikes the chosen option and shows the right one when a choice is revealed", () => {
    coach(recordOf(choice, [false, false, false], null, ["may"]), { kind: "option", index: 1 });
    const panel = document.querySelector<HTMLElement>('[data-coach="solution"]')!;
    expect(panel.querySelector("del")?.textContent).toBe("may");
    expect(panel.querySelector(".cycle-form")?.textContent).toBe("must");
    expect(within(panel).queryByRole("button", { name: /Escúchalo/ })).toBeNull();
  });
});
