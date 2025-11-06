import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
//import { ThemeProvider } from "./components/ui/theme-provider"

/*const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);*/
/*ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
   hemeProvider defaultTheme="light" storageKey="app-theme">
      <App />
    </ThemeProvider>
  </React.StrictMode>
)*/
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);