import React from "react";
import ReactDOM from "react-dom";
import { createStore, Store } from "redux";
import { Provider } from "react-redux";
import "./index.css";
import App from "./App";
import { reducers } from "@/redux";
import { IStoreState } from "@/interfaces/IStoreState";

const store: Store<IStoreState> = createStore(reducers());

ReactDOM.render(
  <Provider store={store}>
    <App />
  </Provider>,
  document.getElementById("root")
);
