import { createBrowserRouter } from "react-router";
import Root from "../features/home/pages/Root";
import Show from "../features/shows/pages/Show";
import Login from "../features/auth/pages/Login";
import Register from "../features/auth/pages/Register";
import Dashboard from "../features/dashboard/pages/Dashboard";
import Library from "../features/library/pages/Library";
import Reader from "../features/library/pages/Reader";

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
    path: "/library",
    Component: Library,
  },
  {
    path: "/read/:bookId",
    Component: Reader,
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