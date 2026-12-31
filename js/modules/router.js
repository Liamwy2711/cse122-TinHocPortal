const DEFAULT_PATH = "home";

function readPath() {
  return window.location.hash.replace(/^#\/?/, "").trim() || DEFAULT_PATH;
}

export function startRouter(onRouteChange) {
  if (typeof onRouteChange !== "function") {
    throw new TypeError("onRouteChange must be a function");
  }

  const notify = () => onRouteChange({ path: readPath() });
  window.addEventListener("hashchange", notify);
  notify();

  return () => window.removeEventListener("hashchange", notify);
}
