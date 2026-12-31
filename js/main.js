import { startRouter } from "./modules/router.js";
import { byId } from "./modules/dom.js";

const routeStatus = byId("route-status");

startRouter(({ path }) => {
  if (routeStatus) {
    routeStatus.textContent = `Vùng nội dung: ${path}`;
  }
});
