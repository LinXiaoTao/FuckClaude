const DESKTOP_MQ = window.matchMedia('(min-width: 1440px)');

function storageKey(campaignId: string): string {
  return `fc:campaign:${campaignId}:closed`;
}

function isClosed(campaignId: string): boolean {
  try {
    return localStorage.getItem(storageKey(campaignId)) === '1';
  } catch {
    return false;
  }
}

function setClosed(campaignId: string): void {
  try {
    localStorage.setItem(storageKey(campaignId), '1');
  } catch {
    /* localStorage unavailable (private mode): the rail only stays closed for this page view */
  }
}

function isPastEndsAt(el: HTMLElement): boolean {
  const { endsAt } = el.dataset;
  return endsAt !== undefined && Date.now() >= Date.parse(endsAt);
}

function hideExpired(): void {
  document.querySelectorAll<HTMLElement>('[data-ends-at]').forEach((el) => {
    el.hidden = isPastEndsAt(el);
  });

  document.querySelectorAll<HTMLElement>('[data-perks]').forEach((container) => {
    const items = [...container.querySelectorAll<HTMLElement>('li')];
    container.hidden = items.length > 0 && items.every((li) => li.hidden);
  });
}

function syncRail(el: HTMLElement): void {
  const { campaignId } = el.dataset;
  const closed = campaignId !== undefined && DESKTOP_MQ.matches && isClosed(campaignId);
  el.hidden = isPastEndsAt(el) || closed;
}

function initRail(el: HTMLElement): void {
  syncRail(el);

  el.querySelector<HTMLButtonElement>('[data-campaign-close]')?.addEventListener('click', () => {
    const { campaignId } = el.dataset;
    if (!campaignId) return;
    setClosed(campaignId);
    if (DESKTOP_MQ.matches) el.hidden = true;
  });

  DESKTOP_MQ.addEventListener('change', () => syncRail(el));
}

hideExpired();
document.querySelectorAll<HTMLElement>('[data-campaign]').forEach(initRail);

export {};
