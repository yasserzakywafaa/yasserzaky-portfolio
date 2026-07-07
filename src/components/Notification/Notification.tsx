import "react-toastify/dist/ReactToastify.css";
import "./Notification.scss";

import {
  ToastContainer,
  ToastContainerProps,
  ToastOptions,
  TypeOptions,
  toast,
} from "react-toastify";

interface NotificationProps extends ToastContainerProps {}

interface NotificationToast {
  content: string | React.ReactNode;
  type?: TypeOptions;
  options?: ToastOptions;
}

export enum ToastTypes {
  Info = "info",
  Error = "error",
  Success = "success",
  Warning = "warning",
  Default = "default",
}

export const Notification = (props: NotificationProps) => {
  return (
    <ToastContainer
      {...props}
      theme={props.theme || "dark"}
      autoClose={props.autoClose ?? 1500}
      position={props.position || "top-right"}
      pauseOnHover={props.pauseOnHover ?? true}
    />
  );
};

export const Notify = (props: NotificationToast) => {
  const renderContent = (): React.ReactNode => {
    return (
      <span dangerouslySetInnerHTML={{ __html: props.content as string }} />
    );
  };

  switch (props.type) {
    case ToastTypes.Info:
      return toast.info(renderContent(), props.options);
    case ToastTypes.Error:
      return toast.error(renderContent(), props.options);
    case ToastTypes.Success:
      return toast.success(renderContent(), props.options);
    case ToastTypes.Warning:
      return toast.warning(renderContent(), props.options);
    default:
      return toast(renderContent(), props.options);
  }
};
