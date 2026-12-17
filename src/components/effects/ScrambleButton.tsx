import React, { useRef } from "react";
import { Button, type ButtonProps } from "@/components/ui/button";
import ScrambleText, { type ScrambleTextHandle } from "./scramble-text";

interface ScrambleButtonProps extends Omit<ButtonProps, "children"> {
  text: string;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
}

export function ScrambleButton({ text, leading, trailing, ...props }: ScrambleButtonProps) {
  const ref = useRef<ScrambleTextHandle>(null);
  return (
    <Button
      {...props}
      onPointerEnter={(event) => {
        ref.current?.play();
        props.onPointerEnter?.(event);
      }}
      onFocus={(event) => {
        ref.current?.play();
        props.onFocus?.(event);
      }}
      onClick={(event) => {
        ref.current?.play();
        props.onClick?.(event);
      }}
    >
      {leading}
      <ScrambleText ref={ref} text={text} />
      {trailing}
    </Button>
  );
}

export default ScrambleButton;
