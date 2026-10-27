import { createRoot } from "react-dom/client";
import "./index.css";

import App from "./App.jsx";
import Sidebar from "./Sidebar.jsx";
import EnableNotifications from "./EnableNotifications.jsx";

createRoot(document.getElementById("root")).render(
  <>
    <App />
    <EnableNotifications />
    {/* <Sidebar /> */}
  </>
);
