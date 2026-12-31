import { startRouter } from "./core/router.js";
import { byId } from "./shared/dom.js";

const routeStatus = byId("route-status");

startRouter(({ path }) => {
  if (routeStatus) {
    routeStatus.textContent = `Vùng nội dung: ${path}`;
  }
});
