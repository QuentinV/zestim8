import ReactDOM from "react-dom/client";
import { HashRouter } from "react-router-dom";
import { ThemeProvider, CssBaseline } from "@mui/material";
import theme from "./theme";
import App from "./App";
import "@quentinv/chorus/style.css";
import { DebugPanel, useSessionState } from "@quentinv/chorus";
import { session } from "./session";

function MyDebugPanel() {
  const state = useSessionState();
  if (localStorage.getItem("zestim8-debug") !== "1") {
    return null;
  }
  return <DebugPanel state={state} />;
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <ThemeProvider theme={theme}>
    <CssBaseline />
    <HashRouter>
      <App />
    </HashRouter>
    <session.Provider>
      <MyDebugPanel />
    </session.Provider>
  </ThemeProvider>,
);
