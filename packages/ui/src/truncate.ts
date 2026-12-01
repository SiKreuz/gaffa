function fullText(element: HTMLElement): string {
  const items = element.querySelectorAll("[data-slot=meta-item]");
  const parts =
    items.length > 0 ? [...items].map((item) => item.textContent) : [element.textContent];
  return parts
    .map((part) => part.replaceAll(/\s+/gu, " ").trim())
    .filter(Boolean)
    .join(" · ");
}

export function titleWhenTruncated(element: HTMLElement): () => void {
  const update = () => {
    if (element.scrollWidth > element.clientWidth) {
      element.title = fullText(element);
    } else {
      element.removeAttribute("title");
    }
  };
  const observer = new ResizeObserver(update);
  observer.observe(element);
  update();
  return () => {
    observer.disconnect();
  };
}
