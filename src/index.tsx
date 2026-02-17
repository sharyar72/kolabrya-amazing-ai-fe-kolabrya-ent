import React, { useEffect } from "react";
import ReactDOM from "react-dom/client";
import { App } from "./App";
import { Buffer } from 'buffer/';
import "./index.css";

if (typeof window !== 'undefined') {
  window.Buffer = window.Buffer || Buffer;
}


// import reportWebVitals from './reportWebVitals';

const root = ReactDOM.createRoot(document.getElementById("root") as Element);

const RootComponent = () => {
  useEffect(() => { // Move useEffect inside a component
    if (import.meta.env.VITE_NODE_ENV === "production") {
      console.clear();
      console.log = () => { };
      console.warn = () => { };
      console.error = () => { };
    }
  }, []);

  return <App />;
};


root.render(
  // <React.StrictMode>
  <RootComponent />
  // </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
// reportWebVitals();