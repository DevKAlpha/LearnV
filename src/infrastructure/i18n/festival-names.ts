import type { FestivalId } from "@/domain/models/cultural-calendar";
import type { Locale } from "@/domain/models/i18n";

const t = (es: string, en: string, ko: string): Record<Locale, string> => ({ es, en, ko });

/** Each festival's name: kept apart from its lessons so the chapter folio can name the day without loading them. */
export const festivalNames: Record<FestivalId, { hangul: string; name: Record<Locale, string> }> = {
  seollal: { hangul: "설날", name: t("Año Nuevo lunar", "Lunar New Year", "설날") },
  samiljeol: { hangul: "삼일절", name: t("Día del Movimiento del 1 de Marzo", "March 1st Movement Day", "삼일절") },
  "childrens-day": { hangul: "어린이날", name: t("Día de los Niños", "Children's Day", "어린이날") },
  chuseok: { hangul: "추석", name: t("Chuseok, fiesta de la cosecha", "Chuseok, the harvest festival", "추석") },
  "hangeul-day": { hangul: "한글날", name: t("Día del Hangul", "Hangeul Day", "한글날") },
  "pepero-day": { hangul: "빼빼로 데이", name: t("Día del Pepero", "Pepero Day", "빼빼로 데이") },
  suneung: { hangul: "수능", name: t("Selectividad coreana (Suneung)", "Korean college entrance exam (Suneung)", "수능") },
  dongji: { hangul: "동지", name: t("Solsticio de invierno", "Winter solstice", "동지") },
};
