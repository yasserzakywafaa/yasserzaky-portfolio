"use client";

export interface ContactFormState {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactInitialState {
  isFetching: boolean;
  contactForm: ContactFormState;
}

export const getContactInitialState = (): ContactInitialState => ({
  isFetching: false,
  contactForm: {
    name: "",
    email: "",
    subject: "",
    message: "",
  },
});
