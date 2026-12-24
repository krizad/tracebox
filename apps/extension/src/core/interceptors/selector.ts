export function getCssSelector(el: Element): string {
  const testId = el.getAttribute('data-testid') || el.getAttribute('data-test');
  if (testId) {
    return `[data-testid="${testId.replace(/"/g, '\\"')}"]`;
  }

  if (el.id) {
    return `${el.tagName.toLowerCase()}#${el.id}`;
  }

  const parts: string[] = [];
  let current: Element | null = el;
  let depth = 0;

  while (current && depth < 4 && current.tagName.toLowerCase() !== 'body') {
    let selector = current.tagName.toLowerCase();
    if (current.id) {
      selector += `#${current.id}`;
      parts.unshift(selector);
      break;
    }

    const classList = Array.from(current.classList)
      .filter((c) => c && !/^(hover|focus|active|js-|css-)/.test(c))
      .slice(0, 2);
    if (classList.length > 0) {
      selector += `.${classList.join('.')}`;
    }

    const parent: Element | null = current.parentElement;
    if (parent) {
      const tagName = current.tagName;
      const siblings = Array.from(parent.children).filter(
        (child: Element) => child.tagName === tagName,
      );
      if (siblings.length > 1) {
        const index = siblings.indexOf(current) + 1;
        selector += `:nth-of-type(${index})`;
      }
    }

    parts.unshift(selector);
    current = parent;
    depth += 1;
  }

  return parts.join(' > ') || el.tagName.toLowerCase();
}
