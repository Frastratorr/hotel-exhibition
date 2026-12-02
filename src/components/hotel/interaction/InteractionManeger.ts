export type InteractionTarget = {
  id: string;
  isOpen: boolean;
  onInteract: () => void;
};

export function createInteractionTarget(
  id: string,
  isOpen: boolean,
  onInteract: () => void
): InteractionTarget {
  return {
    id,
    isOpen,
    onInteract,
  };
}

export function interactWithTarget(
  target: InteractionTarget | null
) {
  if (!target) return;

  target.onInteract();
}