import { createBrowserRouter } from "react-router";
import Login from "./pages/Login";
import Home from "./pages/Home";
import Reports from "./pages/Reports";
import Pool from "./pages/Pool";
import Account from "./pages/Account";
import EditProfile from "./pages/EditProfile";
import Layout from "./components/Layout";
import RootLayout from "./components/RootLayout";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: RootLayout,
    children: [
      {
        path: "login",
        Component: Login,
      },
      {
        path: "/",
        Component: Layout,
        children: [
          { index: true, Component: Home },
          { path: "reports", Component: Reports },
          { path: "pool", Component: Pool },
          { path: "account", Component: Account },
          { path: "account/edit", Component: EditProfile },
        ],
      },
    ]
  }
]);
