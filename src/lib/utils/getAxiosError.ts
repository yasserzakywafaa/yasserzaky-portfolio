import { createAxiosErrorHandler } from "@yasserzakywafaa/client-core";
import { toast } from "react-toastify";

export const getAxiosError = createAxiosErrorHandler(({ content, type }) => {
  if (type === "error") {
    toast.error(content);
  } else {
    toast.info(content);
  }
});
