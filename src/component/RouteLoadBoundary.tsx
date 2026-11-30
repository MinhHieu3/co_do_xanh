import { Component, type ReactNode } from "react";
import { ENGLISH_HOME } from "../seo/publicPath";

const retryKey = "xecodoxanh:page-load-retry";
const retryDelayMs = 30_000;
const assetLoadError = /failed to fetch dynamically imported module|error loading dynamically imported module|importing a module script failed|unable to preload css|loading (?:css )?chunk .*failed/i;

export default class RouteLoadBoundary extends Component<
  { children: ReactNode; pathname: string },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    if (!(error instanceof Error) || !assetLoadError.test(error.message) || !navigator.onLine) return;

    try {
      const now = Date.now();
      if (now - Number(sessionStorage.getItem(retryKey)) < retryDelayMs) return;
      sessionStorage.setItem(retryKey, String(now));
    } catch {
      return;
    }

    window.location.reload();
  }

  componentDidUpdate(previous: Readonly<{ pathname: string }>) {
    if (this.state.failed && previous.pathname !== this.props.pathname) {
      this.setState({ failed: false });
    }
  }

  render() {
    if (!this.state.failed) return this.props.children;
    const english = document.documentElement.lang === "en";
    return (
      <div className="eb min-h-[50vh]">
        <div className="wrap notfound" role="alert">
          <h1>{english ? "This page could not load" : "Chưa tải được trang này"}</h1>
          <p>{english ? "Try loading the page again, or return home." : "Bạn có thể tải lại trang hoặc quay về trang chủ."}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <button type="button" className="btn" onClick={() => window.location.reload()}>
              {english ? "Reload page" : "Tải lại trang"}
            </button>
            <a className="btn btn-ghost" href={english ? ENGLISH_HOME : "/"}>{english ? "Home" : "Về trang chủ"}</a>
          </div>
        </div>
      </div>
    );
  }
}
