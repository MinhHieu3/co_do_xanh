/**
 * Entry chỉ dùng lúc build để prerender HTML tĩnh cho từng route (scripts/prerender.mjs).
 * Không được import vào bundle trình duyệt.
 */
import { StrictMode } from "react";
import { prerender } from "react-dom/static";
import { StaticRouter } from "react-router-dom";
import App from "./App";
import { getEditorialRouteMeta } from "./seo/editorialRouteMeta";
import { publicPages } from "./seo/publicPages";

export { getEditorialRouteMeta as getRouteMeta };

/** Các route công khai cần prerender (không gồm /admin) */
export function publicRoutes(): string[] {
  return publicPages().map(({ path }) => path);
}

async function streamToString(stream: ReadableStream<Uint8Array>) {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let html = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    html += decoder.decode(value, { stream: true });
  }
  return html + decoder.decode();
}

export async function render(url: string, language: "VI" | "EN") {
  // prerender() (React 19) chờ mọi lazy()/Suspense xong mới trả HTML
  const { prelude } = await prerender(
    <StrictMode>
      <StaticRouter location={url}>
        <App initialLanguage={language} />
      </StaticRouter>
    </StrictMode>,
  );
  return streamToString(prelude as ReadableStream<Uint8Array>);
}
