import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { Provider } from "react-redux";
import store from "./redux/store";
import { AuthProvider } from "./context/authcontext";
import { TransactionProvider } from "./context/transactionContext";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  

  <React.StrictMode>
  <Provider store={store}>
    <AuthProvider>
      <TransactionProvider>
        <App />
      </TransactionProvider>
    </AuthProvider>
  </Provider>
</React.StrictMode>

);
