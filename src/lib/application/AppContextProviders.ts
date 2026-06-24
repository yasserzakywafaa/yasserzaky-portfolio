import { ApplicationContextProvider } from "./store/Provider";
import React from "react";
import combineProviders from "./shared/combineProviders";

const contextProviders = [ApplicationContextProvider];

const AppContextProviders: React.FC<{ children: React.ReactNode }> =
  combineProviders(contextProviders);

export default AppContextProviders;
