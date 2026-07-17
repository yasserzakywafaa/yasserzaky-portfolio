"use client";

import axios from "@/src/lib/application/shared/axiosConfig";
import END_POINTS from "@/src/lib/application/shared/endpoints";
import { getAxiosError } from "@/src/lib/utils/getAxiosError";
import { Notify, ToastTypes } from "@/src/components/Notification/Notification";
import { trackEvent } from "@/src/lib/utils/ga4";

import type { ContactFormState } from "./state";
import type { ContactStore } from "./store";

export interface ContactManager {
  handleUpdateContactForm: (key: string, value: string) => void;
  handleSubmitContactForm: (formState: ContactFormState) => Promise<void>;
}

export const useContactManager = (store: ContactStore): ContactManager => {
  const handleUpdateContactForm = (key: string, value: string): void => {
    store.updateContactForm(key, value);
  };

  const handleSubmitContactForm = async (formState: ContactFormState) => {
    store.handleIsFetching(true);

    try {
      await axios.post(
        END_POINTS.CONTACT.SUPPORT,
        { ...formState },
        {
          headers: {
            "Content-Type": "application/json",
            "X-Custom-Header": new Date().toISOString(),
          },
        },
      );

      Notify({
        content: "Email sent successfully",
        type: ToastTypes.Success,
      });

      trackEvent("contact_submit");

      store.resetFormState();
    } catch (error) {
      getAxiosError(error);
    } finally {
      store.handleIsFetching(false);
    }
  };

  return {
    handleUpdateContactForm,
    handleSubmitContactForm,
  };
};
