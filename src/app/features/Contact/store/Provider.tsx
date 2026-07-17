"use client";

import { createContext, useContext, type ReactNode } from "react";

import { useContactManager, type ContactManager } from "./manager";
import useContactStore, { type ContactStore } from "./store";

export interface ContactContextProps {
  store: ContactStore;
  manager: ContactManager;
}

const ContactContext = createContext<ContactContextProps | undefined>(
  undefined,
);

export const useContactContext = () => {
  const context = useContext(ContactContext);
  if (!context) {
    throw new Error(
      "useContactContext must be used within a ContactContextProvider",
    );
  }
  return context;
};

export const ContactContextProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const store = useContactStore();
  const manager = useContactManager(store);

  return (
    <ContactContext.Provider value={{ store, manager }}>
      {children}
    </ContactContext.Provider>
  );
};
