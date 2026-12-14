import type { CertificationNoticeKind } from "@/domain/models/certification-notices";
import type { Locale } from "@/domain/models/i18n";

/** Story 80: notices about certifications that add points to a GKS application. */
type NoticeCopy = {
  kicker: string;
  title: string;
  intro: string;
  kinds: Record<CertificationNoticeKind, string>;
  deadline: Record<CertificationNoticeKind, (date: string, opens: string | null) => string>;
  daysLeft: (days: number) => string;
  test: (date: string) => string;
  results: (date: string) => string;
  countsFor: (year: number) => string;
  scores: (band: string, weight: string) => string;
  estimated: string;
  official: string;
  dismiss: string;
  dismissLabel: (name: string) => string;
  empty: string;
  pending: (names: string) => string;
  homeTitle: (count: number) => string;
  homeLink: string;
  system: {
    title: string;
    on: string;
    off: string;
    enable: string;
    disable: string;
    denied: string;
    unsupported: string;
  };
  notification: {
    title: (name: string) => string;
    body: (kind: CertificationNoticeKind, date: string) => string;
  };
};

export const noticeDateLocales: Record<Locale, string> = { es: "es-ES", en: "en-GB", ko: "ko-KR" };

export function formatNoticeDate(locale: Locale, date: string) {
  return new Intl.DateTimeFormat(noticeDateLocales[locale], { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
    .format(new Date(`${date}T12:00:00Z`));
}

export const certificationNoticeCopy: Record<Locale, NoticeCopy> = {
  es: {
    kicker: "Avisos de certificaciones",
    title: "Certificaciones que suman puntos ahora",
    intro: "Solo aparecen las que puntúan en la GKS y cuyo resultado llega a tiempo para tu solicitud.",
    kinds: {
      "registration-soon": "Inscripción a punto de abrir",
      "registration-open": "Inscripción abierta",
      available: "Disponible todo el año",
    },
    deadline: {
      "registration-soon": (date, opens) => `Abre el ${opens}; cierra el ${date}.`,
      "registration-open": (date) => `Inscríbete antes del ${date}.`,
      available: (date) => `Examínate antes del ${date} para que el resultado llegue a tiempo.`,
    },
    daysLeft: (days) => days === 0 ? "Último día" : days === 1 ? "Queda 1 día" : `Quedan ${days} días`,
    test: (date) => `Examen: ${date}`,
    results: (date) => `Resultados: ${date}`,
    countsFor: (year) => `Cuenta para la GKS-U ${year}`,
    scores: (band, weight) => `Suma en la GKS: ${band} → ${weight}`,
    estimated: "Fecha estimada: el plazo de la GKS aún no está confirmado.",
    official: "Web oficial",
    dismiss: "Descartar",
    dismissLabel: (name) => `Descartar el aviso de ${name}`,
    empty: "Ahora no hay ninguna certificación con plazo abierto que llegue a tiempo para tu solicitud.",
    pending: (names) => `${names}: las próximas convocatorias aún no están publicadas. Consulta la web oficial.`,
    homeTitle: (count) => count === 1 ? "Una certificación suma puntos ahora" : `${count} certificaciones suman puntos ahora`,
    homeLink: "Ver avisos en Beca",
    system: {
      title: "Notificaciones del sistema",
      on: "Te avisaremos también con una notificación cuando haya un aviso nuevo y LearnV esté abierta.",
      off: "Recibe también una notificación cuando haya un aviso nuevo y LearnV esté abierta.",
      enable: "Avisarme con notificaciones",
      disable: "Desactivar notificaciones",
      denied: "El navegador tiene bloqueadas las notificaciones de LearnV. Puedes permitirlas en sus ajustes del sitio.",
      unsupported: "Este navegador no permite notificaciones. Los avisos seguirán apareciendo aquí y en Inicio.",
    },
    notification: {
      title: (name) => `${name} suma puntos en tu GKS`,
      body: (kind, date) => kind === "available"
        ? `Examínate antes del ${date} para que el resultado llegue a tiempo.`
        : kind === "registration-open" ? `Inscripción abierta hasta el ${date}.` : `La inscripción abre pronto y cierra el ${date}.`,
    },
  },
  en: {
    kicker: "Certification notices",
    title: "Certifications that add points now",
    intro: "Only tests the GKS scores whose result arrives in time for your application are listed.",
    kinds: {
      "registration-soon": "Registration opens soon",
      "registration-open": "Registration open",
      available: "Available all year",
    },
    deadline: {
      "registration-soon": (date, opens) => `Opens on ${opens}; closes on ${date}.`,
      "registration-open": (date) => `Register by ${date}.`,
      available: (date) => `Sit it by ${date} so the result arrives in time.`,
    },
    daysLeft: (days) => days === 0 ? "Last day" : days === 1 ? "1 day left" : `${days} days left`,
    test: (date) => `Test: ${date}`,
    results: (date) => `Results: ${date}`,
    countsFor: (year) => `Counts for GKS-U ${year}`,
    scores: (band, weight) => `Adds to your GKS score: ${band} → ${weight}`,
    estimated: "Estimated date: the GKS deadline is not confirmed yet.",
    official: "Official website",
    dismiss: "Dismiss",
    dismissLabel: (name) => `Dismiss the ${name} notice`,
    empty: "No certification has an open deadline right now that would arrive in time for your application.",
    pending: (names) => `${names}: the next sittings are not published yet. Check the official website.`,
    homeTitle: (count) => count === 1 ? "One certification adds points now" : `${count} certifications add points now`,
    homeLink: "See notices in Scholarship",
    system: {
      title: "System notifications",
      on: "You will also get a notification when there is a new notice and LearnV is open.",
      off: "Also get a notification when there is a new notice and LearnV is open.",
      enable: "Notify me",
      disable: "Turn off notifications",
      denied: "Your browser blocks notifications from LearnV. You can allow them in its site settings.",
      unsupported: "This browser does not support notifications. Notices will keep showing here and on Home.",
    },
    notification: {
      title: (name) => `${name} adds points to your GKS`,
      body: (kind, date) => kind === "available"
        ? `Sit it by ${date} so the result arrives in time.`
        : kind === "registration-open" ? `Registration open until ${date}.` : `Registration opens soon and closes on ${date}.`,
    },
  },
  ko: {
    kicker: "자격시험 알림",
    title: "지금 점수에 도움이 되는 자격시험",
    intro: "GKS 평가에 반영되고 결과가 지원 마감 전에 나오는 시험만 보여 드립니다.",
    kinds: {
      "registration-soon": "접수 곧 시작",
      "registration-open": "접수 중",
      available: "연중 응시 가능",
    },
    deadline: {
      "registration-soon": (date, opens) => `${opens} 접수 시작, ${date} 마감.`,
      "registration-open": (date) => `${date}까지 접수하세요.`,
      available: (date) => `결과가 제때 나오도록 ${date}까지 응시하세요.`,
    },
    daysLeft: (days) => days === 0 ? "오늘 마감" : `${days}일 남음`,
    test: (date) => `시험일: ${date}`,
    results: (date) => `성적 발표: ${date}`,
    countsFor: (year) => `GKS-U ${year} 지원에 반영`,
    scores: (band, weight) => `GKS 점수 반영: ${band} → ${weight}`,
    estimated: "추정 날짜: GKS 마감일이 아직 확정되지 않았습니다.",
    official: "공식 사이트",
    dismiss: "닫기",
    dismissLabel: (name) => `${name} 알림 닫기`,
    empty: "지금은 지원 마감 전에 결과가 나오는 접수 중인 자격시험이 없습니다.",
    pending: (names) => `${names}: 다음 시험 일정이 아직 발표되지 않았습니다. 공식 사이트를 확인하세요.`,
    homeTitle: (count) => `지금 점수에 도움이 되는 자격시험 ${count}개`,
    homeLink: "장학금 화면에서 알림 보기",
    system: {
      title: "시스템 알림",
      on: "새 알림이 생기면 LearnV가 열려 있을 때 시스템 알림으로도 알려 드립니다.",
      off: "새 알림이 생기면 LearnV가 열려 있을 때 시스템 알림으로도 받기.",
      enable: "알림 받기",
      disable: "알림 끄기",
      denied: "브라우저가 LearnV 알림을 차단했습니다. 사이트 설정에서 허용할 수 있습니다.",
      unsupported: "이 브라우저는 알림을 지원하지 않습니다. 알림은 계속 여기와 홈에 표시됩니다.",
    },
    notification: {
      title: (name) => `${name}: GKS 점수에 도움이 됩니다`,
      body: (kind, date) => kind === "available"
        ? `결과가 제때 나오도록 ${date}까지 응시하세요.`
        : kind === "registration-open" ? `${date}까지 접수 중입니다.` : `곧 접수가 시작되며 ${date}에 마감됩니다.`,
    },
  },
};
