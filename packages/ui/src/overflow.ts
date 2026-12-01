function clipsBelow(element: Element, root: Element): boolean {
  for (
    let parent = element.parentElement;
    parent && parent !== root;
    parent = parent.parentElement
  ) {
    if (getComputedStyle(parent).overflowX !== "visible") {
      return true;
    }
  }
  return false;
}

function sticksOut(element: Element, bounds: DOMRect): boolean {
  const box = element.getBoundingClientRect();
  const spills =
    getComputedStyle(element).overflowX === "visible" &&
    element.clientWidth > 0 &&
    element.scrollWidth > element.clientWidth + 1;
  return spills || box.left < bounds.left - 1 || box.right > bounds.right + 1;
}

export function overflowing(root: Element): string[] {
  const bounds = root.getBoundingClientRect();
  return [...root.querySelectorAll("*")]
    .filter((element) => {
      const box = element.getBoundingClientRect();
      if (box.width === 0 || box.height === 0 || clipsBelow(element, root)) {
        return false;
      }
      return sticksOut(element, bounds);
    })
    .map(
      (element) =>
        `<${element.tagName.toLowerCase()}> "${element.textContent.trim().slice(0, 40)}"`,
    );
}
