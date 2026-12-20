/**
 * Live copyright replacement and one-click copy for the MIT-FC 1.0 generator.
 */
import {
  MIT_FC_BADGE_MARKDOWN,
  MIT_FC_DEFAULT_HOLDER,
  MIT_FC_DEFAULT_YEAR,
  renderMitFcLicense,
} from '../config/mit-fc-license';
import { loadLocaleData } from '../i18n/locale-data-client';
import { langFromDocument, useTranslations } from '../i18n/ui-client';

await loadLocaleData(langFromDocument());
const t = useTranslations(langFromDocument());

const yearInput = document.querySelector<HTMLInputElement>('#license-year');
const holderInput = document.querySelector<HTMLInputElement>('#license-holder');
const licensePre = document.querySelector<HTMLElement>('#license-text');
const copyLicenseBtn = document.querySelector<HTMLButtonElement>('#license-copy');
const copyBadgeBtn = document.querySelector<HTMLButtonElement>('#license-copy-badge');

function currentLicense(): string {
  return renderMitFcLicense(
    yearInput?.value ?? MIT_FC_DEFAULT_YEAR,
    holderInput?.value ?? MIT_FC_DEFAULT_HOLDER,
  );
}

function refreshLicense(): void {
  if (licensePre) licensePre.textContent = currentLicense();
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through */
  }
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.insetInlineStart = '-9999px';
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  area.remove();
  return ok;
}

function flashCopied(btn: HTMLButtonElement): void {
  const idle = btn.dataset.idleLabel ?? btn.textContent ?? '';
  btn.dataset.idleLabel = idle;
  btn.classList.add('is-copied');
  btn.textContent = t('license.copied');
  window.setTimeout(() => {
    btn.classList.remove('is-copied');
    btn.textContent = idle;
  }, 1600);
}

yearInput?.addEventListener('input', refreshLicense);
holderInput?.addEventListener('input', refreshLicense);

copyLicenseBtn?.addEventListener('click', async () => {
  const ok = await copyText(currentLicense());
  if (ok) flashCopied(copyLicenseBtn);
});

copyBadgeBtn?.addEventListener('click', async () => {
  const ok = await copyText(MIT_FC_BADGE_MARKDOWN);
  if (ok) flashCopied(copyBadgeBtn);
});

refreshLicense();
