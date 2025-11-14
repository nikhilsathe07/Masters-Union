// src/main.jsx
import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { store } from "./features/store"; 
import App from "./App.jsx";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(

    <Provider store={store}>
      {" "}
      {/* Wrap App with Redux Provider */}
      <App />
    </Provider>
 
);
