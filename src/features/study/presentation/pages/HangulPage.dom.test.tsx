// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { hangulCopy } from "@/infrastructure/i18n/hangul-copy";
import { translations } from "@/infrastructure/i18n/translations";
import { HangulPage } from "./HangulPage";

const voice = vi.hoisted(() => ({ available: true, speak: vi.fn<(text: string) => void>() }));
vi.mock("@/application/i18n/I18nContext", () => ({ useI18n: () => ({ locale: "es", copy: translations.es }) }));
vi.mock("@/application/controllers/useQuickSpeech", () => ({ useQuickSpeech: () => ({ speak: voice.speak, available: voice.available }) }));
const track = vi.hoisted(() => vi.fn());
vi.mock("@/application/controllers/learningJourneyEvents", () => ({ trackLearning: track }));

afterEach(() => { cleanup(); voice.speak.mockClear(); track.mockClear(); voice.available = true; });
const copy = hangulCopy.es;
const vowels = () => screen.getByRole("region", { name: copy.vowelsTitle });

describe("Hangul vowel minimal pairs", () => {
  it("plays one word of each pair and grades the choice by ear, then records the practice", () => {
    render(<MemoryRouter><HangulPage /></MemoryRouter>);
    const section = vowels();
    for (let round = 1; round <= 6; round += 1) {
      expect(within(section).getByText(`${copy.question} ${round} ${copy.of} 6`)).toBeTruthy();
      fireEvent.click(within(section).getByRole("button", { name: copy.listen }));
      const heard = voice.speak.mock.lastCall?.[0];
      const options = within(section).getByRole("radiogroup", { name: copy.pairsQuestion });
      expect(within(options).getAllByRole("radio")).toHaveLength(2);
      fireEvent.click(within(options).getByRole("radio", { name: heard }));
      expect(within(section).getByText(copy.correct)).toBeTruthy();
      fireEvent.click(within(section).getByRole("button", { name: round === 6 ? copy.finish : copy.next }));
    }
    expect(within(section).getByRole("status").textContent).toContain(copy.result(6, 6));
    expect(track).toHaveBeenCalledWith(expect.objectContaining({ itemId: "hangul-vowel-pairs", skill: "pronunciation", score: 100, passed: true }));
  });

  it("shows the right word after a wrong choice", () => {
    render(<MemoryRouter><HangulPage /></MemoryRouter>);
    const section = vowels();
    fireEvent.click(within(section).getByRole("button", { name: copy.listen }));
    const heard = voice.speak.mock.lastCall?.[0];
    const options = within(section).getByRole("radiogroup", { name: copy.pairsQuestion });
    const other = within(options).getAllByRole("radio").find((radio) => radio.textContent !== heard)!;
    fireEvent.click(other);
    expect(within(section).getByText(`${copy.wrong}: ${heard}`)).toBeTruthy();
  });

  it("is left out without a Korean voice, since the pairs can only be heard", () => {
    voice.available = false;
    render(<MemoryRouter><HangulPage /></MemoryRouter>);
    expect(within(vowels()).queryByRole("radiogroup", { name: copy.pairsQuestion })).toBeNull();
    expect(within(vowels()).queryByText(copy.pairsTitle)).toBeNull();
  });
});
