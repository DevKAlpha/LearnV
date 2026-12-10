import type { TestSkill } from "@/domain/models/language-test";

/** Story 65: one small motif per skill (book, blocks, cards, notebook, headphones, voice), shared by both languages. */
export function PathSkillMotif({ skill }: { skill: TestSkill }) {
  return <img className="test-path-culture-accent test-path-motif" src={`${import.meta.env.BASE_URL}illustrations/path-motifs/${skill}.svg`} width="200" height="160" loading="lazy" decoding="async" alt="" aria-hidden="true" draggable="false" />;
}
