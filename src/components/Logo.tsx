import * as React from "react";

import { routes } from "@/src/lib/application/routes";
import { useRouter } from "next/navigation";

export interface LogoProps {
  variant?: LogoVariant;
  component?: LogoComponentEnum;
  style?: React.CSSProperties;
  onClick?: () => void;
}

export enum LogoComponentEnum {
  ANCHOR = "anchor",
  IMAGE = "image",
}

export type LogoVariant = "small" | "full";

const Logo = (props: LogoProps) => {
  const router = useRouter();
  const {
    variant = "full",
    component = LogoComponentEnum.IMAGE,
    style,
    onClick,
  } = props;

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else if (component === LogoComponentEnum.ANCHOR) {
      router.push(routes.main);
    }
  };

  const size = style?.width ?? (variant === "small" ? "20px" : "24px");

  return (
    <svg
      viewBox="0 0 76 65"
      role="img"
      aria-label="App logo"
      onClick={handleClick}
      style={{
        width: size,
        height: "auto",
        fill: "currentColor",
        cursor: component === LogoComponentEnum.ANCHOR ? "pointer" : "default",
        display: "block",
        ...style,
      }}
    >
      <path d="M37.5274 0L75.0548 65H0L37.5274 0Z" />
    </svg>
  );
};

export default Logo;
