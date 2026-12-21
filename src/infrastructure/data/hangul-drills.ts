import type { FinalSound } from "@/domain/models/hangul";

/*
 * The words the Hangul page reads aloud besides single syllables: the final-consonant table,
 * liaison and the vowel minimal pairs. Kept here so tools/voices/generate.mjs records them
 * (voice-texts.ts) with one steady voice.
 */

/** The seven final sounds, the letters that make each one and example words with how they sound. */
export const BATCHIM: readonly { sound: FinalSound; rr: string; letters: string; examples: readonly (readonly [string, string?])[] }[] = [
  { sound: "ㄱ", rr: "k", letters: "ㄱ ㄲ ㅋ ㄳ ㄺ", examples: [["학"], ["밖", "박"], ["부엌", "부억"], ["닭", "닥"]] },
  { sound: "ㄴ", rr: "n", letters: "ㄴ ㄵ ㄶ", examples: [["산"], ["앉다", "안따"], ["많다", "만타"]] },
  { sound: "ㄷ", rr: "t", letters: "ㄷ ㅅ ㅆ ㅈ ㅊ ㅌ ㅎ", examples: [["옷", "옫"], ["낮", "낟"], ["꽃", "꼳"], ["밭", "받"]] },
  { sound: "ㄹ", rr: "l", letters: "ㄹ ㄼ ㄽ ㄾ ㅀ", examples: [["물"], ["여덟", "여덜"]] },
  { sound: "ㅁ", rr: "m", letters: "ㅁ ㄻ", examples: [["밤"], ["삶", "삼"]] },
  { sound: "ㅂ", rr: "p", letters: "ㅂ ㅍ ㅄ ㄿ", examples: [["밥"], ["앞", "압"], ["값", "갑"]] },
  { sound: "ㅇ", rr: "ng", letters: "ㅇ", examples: [["방"], ["학생"]] },
];

/** Liaison: a final consonant moves to the next syllable when it starts with ㅇ. */
export const LIAISON: readonly (readonly [string, string])[] = [["음악", "으막"], ["한국어", "한구거"], ["옷이", "오시"], ["읽어요", "일거요"]];

/**
 * Vowel minimal pairs (Phase 10.5): the vowels Spanish speakers merge. Real words or syllables
 * that differ only in ㅓ/ㅗ, ㅓ/ㅡ or ㅡ/ㅜ. Consonant triads stay out until native recordings.
 */
export const VOWEL_PAIRS: readonly (readonly [string, string])[] = [["어", "오"], ["어", "으"], ["으", "우"], ["거기", "고기"], ["글", "굴"], ["서다", "소다"]];
