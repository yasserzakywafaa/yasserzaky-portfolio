import { combineProviders } from "@yasserzakywafaa/client-core";
import { ApplicationContextProvider } from "./store/Provider";
import React from "react";

const contextProviders = [ApplicationContextProvider];

const AppContextProviders: React.FC<{ children: React.ReactNode }> =
  combineProviders(contextProviders);

export default AppContextProviders;
