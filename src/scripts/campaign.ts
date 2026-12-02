function isPastEndsAt(el: HTMLElement): boolean {
  const { endsAt } = el.dataset;
  return endsAt !== undefined && Date.now() >= Date.parse(endsAt);
}

document.querySelectorAll<HTMLElement>('[data-ends-at]').forEach((el) => {
  el.hidden = isPastEndsAt(el);
});

document.querySelectorAll<HTMLElement>('[data-perks]').forEach((container) => {
  const items = [...container.querySelectorAll<HTMLElement>('li')];
  container.hidden = items.length > 0 && items.every((li) => li.hidden);
});

export {};
