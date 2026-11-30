export const ENGLISH_HOME = "/index-en";

export function publicPath(pathname: string) {
  const path = pathname.replace(/\/+$/, "") || "/";
  return path === "/index-en.html" ? ENGLISH_HOME : path;
}
