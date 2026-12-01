/** Which language a route belongs to: the mobile brand mark takes its colour from it (app.css). */
export function appContextOf(pathname: string): "english" | "korean" | "general" {
  if (pathname.includes("/tests/en") || pathname.includes("/study/english")) return "english";
  if (pathname.includes("/tests/ko") || pathname.includes("/study/korean")) return "korean";
  return "general";
}
