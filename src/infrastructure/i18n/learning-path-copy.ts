const pad = (step: number) => String(step).padStart(2, "0");

export const learningPathCopy = {
  es: {
    preparation: "Antes de empezar",
    window: (start: number, end: number, total: number) => `Actividades ${start}–${end} de ${total}`,
    full: (total: number) => `Ruta completa · ${total} actividades`,
    expand: (total: number) => `Ver ruta completa (${total})`,
    collapse: "Recortar ruta",
    jump: (step: number) => `Ir a la actividad ${pad(step)}`,
    chapter: (part: number) => `Tramo ${part}`,
    finished: "Ruta completada · puedes repasar cualquier actividad",
    legend: "Sigue los números. El tulipán te espera en tu próxima actividad y el candado marca las que aún están bloqueadas.",
  },
  en: {
    preparation: "Before you start",
    window: (start: number, end: number, total: number) => `Activities ${start}–${end} of ${total}`,
    full: (total: number) => `Full path · ${total} activities`,
    expand: (total: number) => `Show full path (${total})`,
    collapse: "Trim path",
    jump: (step: number) => `Go to activity ${pad(step)}`,
    chapter: (part: number) => `Part ${part}`,
    finished: "Path complete · revisit any activity",
    legend: "Follow the numbers. The tulip waits at your next activity; a lock marks one you have not unlocked yet.",
  },
  ko: {
    preparation: "시작 전 확인",
    window: (start: number, end: number, total: number) => `전체 ${total}개 중 ${start}–${end}단계`,
    full: (total: number) => `전체 경로 · ${total}개 활동`,
    expand: (total: number) => `전체 경로 보기 (${total})`,
    collapse: "경로 줄이기",
    jump: (step: number) => `${pad(step)}단계로 이동`,
    chapter: (part: number) => `${part}구간`,
    finished: "경로 완료 · 모든 활동을 복습할 수 있습니다",
    legend: "번호 순서대로 진행하세요. 튤립이 다음 활동에서 기다리고, 자물쇠는 아직 열리지 않은 활동을 나타냅니다.",
  },
} as const;
