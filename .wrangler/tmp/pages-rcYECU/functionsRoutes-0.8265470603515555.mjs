import { onRequestGet as __api_velocities_js_onRequestGet } from "/home/nerg/Desktop/Portfolio/PortfolioSite/functions/api/velocities.js"

export const routes = [
    {
      routePath: "/api/velocities",
      mountPath: "/api",
      method: "GET",
      middlewares: [],
      modules: [__api_velocities_js_onRequestGet],
    },
  ]