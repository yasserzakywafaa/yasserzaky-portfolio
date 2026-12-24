"use client";

import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ComponentProps, type MouseEvent } from "react";
import { Box, Button, Link, Typography, type BoxProps, type ButtonProps, type LinkProps, type TypographyProps } from "@mui/material";
import { startMorph, useMorph } from "@yasserzakywafaa/client-core/web/motion";

/** Left click without a modifier key: the browser keeps "open in a new tab" and the like. */
const isPlainClick = (event: MouseEvent) =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

type MorphAnchorProps = Omit<ComponentProps<typeof NextLink>, "href"> & { href: string; morphId: string };

/** A link whose card (`MorphCard` with the same id) grows into the card on the page it opens. */
const MorphAnchor = ({ href, morphId, onClick, ...props }: MorphAnchorProps) => {
  const router = useRouter();
  const open = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || !isPlainClick(event)) return;
    event.preventDefault();
    startMorph(morphId, () => router.push(href));
  };
  return <NextLink href={href} onClick={open} {...props} />;
};

interface MorphTarget {
  href: string;
  morphId: string;
}

export const MorphLink = (props: LinkProps & MorphTarget) => <Link component={MorphAnchor} {...props} />;
export const MorphButton = (props: ButtonProps & MorphTarget) => <Button component={MorphAnchor} {...props} />;

type MorphCardProps = BoxProps & { id: string; "data-reveal"?: string; "aria-labelledby"?: string };

/** The box that grows. When it has just grown from the other page it is shown at once, without the scroll fade. */
export const MorphCard = ({ "data-reveal": reveal, ...props }: MorphCardProps) => {
  const style = useMorph(props.id)("card");
  const [arrived] = useState(Boolean(style));
  return <Box data-reveal={arrived ? undefined : reveal} style={style} {...props} />;
};

/** The name inside a `MorphCard`: it moves with the box. */
export const MorphTitle = ({ morphId, ...props }: TypographyProps & { morphId: string; component?: React.ElementType }) => (
  <Typography style={useMorph(morphId)("title")} {...props} />
);
