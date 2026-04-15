import { createBrowserRouter } from "react-router";
import Root from "./Root";
import Show from "./Show";
import Login from "./Login";
import Register from "./Register";
import Dashboard from "./Dashboard";

let router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      {
        path: "shows/:showId",
        Component: Show,
      },
    ],
  },
  {
    path: "/login",
    Component: Login,
  },
  {
    path: "/register",
    Component: Register,
  },
  {
    path: "/dashboard",
    Component: Dashboard,
  }
]);

export default router;