import type { QueryClient } from "@tanstack/react-query";
import { createRootRouteWithContext, createRoute, createRouter } from "@tanstack/react-router";
import App from "./App";
import Dashboard from "./pages/dashboard";
import Inventory from "./pages/Inventory";
import Machines from "./pages/machines";
import { validateMachinesSearch } from "./pages/machines/searchParams";
import Orders from "./pages/Orders";
import { queryClient } from "./queries";

const rootRoute = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  component: App,
});

const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: Dashboard,
});

const inventoryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/inventory",
  component: Inventory,
});

const ordersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/orders",
  component: Orders,
});

const machinesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/machines",
  validateSearch: validateMachinesSearch,
  component: Machines,
});

export const routeTree = rootRoute.addChildren([
  dashboardRoute,
  inventoryRoute,
  ordersRoute,
  machinesRoute,
]);

export const router = createRouter({
  routeTree,
  context: { queryClient },
  defaultPreload: "intent",
  defaultStructuralSharing: true,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
