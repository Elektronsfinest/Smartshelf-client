import { createBrowserRouter } from "react-router";
import Root from "../features/home/pages/Root";
import Show from "../features/shows/pages/Show";
import Login from "../features/auth/pages/Login";
import Register from "../features/auth/pages/Register";
import Dashboard from "../features/dashboard/pages/Dashboard";
import Library from "../features/library/pages/Library";
import Reader from "../features/library/pages/Reader";
import Friends from "../features/friends/pages/Friends";
import Forum from "../features/forum/pages/Forum";
import Settings from "../features/settings/pages/Settings";
import Profile from "../features/profile/pages/Profile";

let router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      {
        path: "shows/:showId",
        Component: Show,
      },
      {
        path: "friends",
        Component: Friends,
      },
      {
        path: "forum",
        Component: Forum,
      },
      {
        path: "library",
        Component: Library,
      },
      {
        path: "read/:bookId",
        Component: Reader,
      },
      {
        path: "settings",
        Component: Settings,
      },
      {
        path: "profile/:userId",
        Component: Profile,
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