
import { useEffect, useRef } from "react";

export type PlayerKeys = {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  interact: boolean;
};

export function usePlayerControls() {
  const keys = useRef<PlayerKeys>({
    forward: false,
    backward: false,
    left: false,
    right: false,
    interact: false,
  });

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        ["KeyW", "KeyA", "KeyS", "KeyD", "KeyE"].includes(event.code)
      ) {
        event.preventDefault();
      }

      if (event.code === "KeyW") keys.current.forward = true;
      if (event.code === "KeyS") keys.current.backward = true;
      if (event.code === "KeyA") keys.current.left = true;
      if (event.code === "KeyD") keys.current.right = true;
      if (event.code === "KeyE") keys.current.interact = true;
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.code === "KeyW") keys.current.forward = false;
      if (event.code === "KeyS") keys.current.backward = false;
      if (event.code === "KeyA") keys.current.left = false;
      if (event.code === "KeyD") keys.current.right = false;
      if (event.code === "KeyE") keys.current.interact = false;
    };

    const handleBlur = () => {
      keys.current = {
        forward: false,
        backward: false,
        left: false,
        right: false,
        interact: false,
      };
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", handleBlur);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", handleBlur);
    };
  }, []);

  return keys;
}
