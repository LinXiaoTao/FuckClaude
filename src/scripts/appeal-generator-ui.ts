import { loadLocaleData } from '../i18n/locale-data-client';
import { langFromDocument, useTranslations } from '../i18n/ui-client';
import {
  APPEAL_PLANS,
  APPEAL_REASONS,
  APPEAL_SURFACES,
  emptyFacts,
  generateAppeal,
  nextVariant,
  runSelfCheck,
  type AppealFacts,
  type AppealPlan,
  type AppealReason,
  type AppealSurface,
} from '../lib/appeal-generator';

function isReason(value: string): value is AppealReason {
  return (APPEAL_REASONS as readonly string[]).includes(value);
}

function isPlan(value: string): value is AppealPlan {
  return (APPEAL_PLANS as readonly string[]).includes(value);
}

function isSurface(value: string): value is AppealSurface {
  return (APPEAL_SURFACES as readonly string[]).includes(value);
}

function readFacts(root: HTMLElement): AppealFacts {
  const facts = emptyFacts();
  const reason = root.querySelector<HTMLInputElement>('input[name="appeal-reason"]:checked')?.value ?? '';
  facts.reason = isReason(reason) ? reason : '';
  facts.noticeText = root.querySelector<HTMLTextAreaElement>('#appeal-notice')?.value ?? '';
  facts.suspensionDate = root.querySelector<HTMLInputElement>('#appeal-date')?.value ?? '';
  facts.useCases = [1, 2, 3].map(
    (n) => root.querySelector<HTMLInputElement>(`#appeal-use-${n}`)?.value ?? '',
  );
  facts.surfaces = [...root.querySelectorAll<HTMLInputElement>('input[name="appeal-surface"]:checked')]
    .map((el) => el.value)
    .filter(isSurface);
  const plan = root.querySelector<HTMLSelectElement>('#appeal-plan')?.value ?? '';
  facts.plan = isPlan(plan) ? plan : '';
  facts.usageDuration = root.querySelector<HTMLInputElement>('#appeal-duration')?.value ?? '';
  facts.lastNormalAction = root.querySelector<HTMLInputElement>('#appeal-last-action')?.value ?? '';
  facts.personalUseOnly = Boolean(
    root.querySelector<HTMLInputElement>('#appeal-personal')?.checked,
  );
  facts.kycDate = root.querySelector<HTMLInputElement>('#appeal-kyc-date')?.value ?? '';
  facts.billingNote = root.querySelector<HTMLInputElement>('#appeal-billing')?.value ?? '';
  facts.locationClarification =
    root.querySelector<HTMLTextAreaElement>('#appeal-location')?.value ?? '';
  facts.wasTraveling = Boolean(root.querySelector<HTMLInputElement>('#appeal-travel')?.checked);
  facts.travelNote = root.querySelector<HTMLInputElement>('#appeal-travel-note')?.value ?? '';
  return facts;
}

function setHidden(el: Element | null, hidden: boolean): void {
  if (!(el instanceof HTMLElement)) return;
  el.hidden = hidden;
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export async function mountAppealGenerator(): Promise<void> {
  const rootEl = document.querySelector<HTMLElement>('[data-appeal]');
  if (!rootEl) return;
  const root: HTMLElement = rootEl;

  const lang = langFromDocument();
  await loadLocaleData(lang);
  const t = useTranslations(lang);

  let variant = 0;

  const box1 = root.querySelector<HTMLTextAreaElement>('#appeal-box-1');
  const box2 = root.querySelector<HTMLTextAreaElement>('#appeal-box-2');
  const variantLabel = root.querySelector<HTMLElement>('[data-appeal-variant]');
  const checks = root.querySelector<HTMLElement>('[data-appeal-checks]');
  const count1 = root.querySelector<HTMLElement>('[data-appeal-count="1"]');
  const count2 = root.querySelector<HTMLElement>('[data-appeal-count="2"]');
  const regionWarn = root.querySelector<HTMLElement>('[data-appeal-region-warn]');
  const orgNote = root.querySelector<HTMLElement>('[data-appeal-org-note]');
  const kycField = root.querySelector<HTMLElement>('[data-appeal-kyc]');
  const locationFields = root.querySelector<HTMLElement>('[data-appeal-location]');

  function render(): void {
    const facts = readFacts(root);
    const output = generateAppeal(facts, variant);
    const check = runSelfCheck(facts, output);

    if (box1) box1.value = output.box1;
    if (box2) box2.value = output.box2;
    if (variantLabel) {
      variantLabel.textContent = t('appeal.variant')
        .replace('{n}', String(output.variantIndex + 1))
        .replace('{total}', '4');
    }
    if (count1) {
      count1.textContent = t('appeal.counts')
        .replace('{chars}', String(check.box1.chars))
        .replace('{words}', String(check.box1.words));
      count1.dataset.over = check.box1.overLimit ? 'true' : 'false';
    }
    if (count2) {
      count2.textContent = t('appeal.counts')
        .replace('{chars}', String(check.box2.chars))
        .replace('{words}', String(check.box2.words));
      count2.dataset.over = check.box2.overLimit ? 'true' : 'false';
    }

    setHidden(regionWarn, facts.reason !== 'unsupported_region');
    setHidden(orgNote, facts.reason !== 'organization');
    setHidden(kycField, facts.reason !== 'kyc');
    setHidden(locationFields, facts.reason !== 'unsupported_region');

    if (checks) {
      checks.replaceChildren();
      if (check.issues.length === 0) {
        const ok = document.createElement('p');
        ok.className = 'appeal__check appeal__check--ok';
        ok.textContent = t('appeal.check.ok');
        checks.append(ok);
      } else {
        const list = document.createElement('ul');
        list.className = 'appeal__check-list';
        for (const issue of check.issues) {
          const item = document.createElement('li');
          item.className = `appeal__check appeal__check--${issue.severity}`;
          const text = t(issue.messageKey);
          item.textContent = issue.detail ? `${text} (${issue.detail})` : text;
          list.append(item);
        }
        checks.append(list);
      }
    }
  }

  root.addEventListener('input', render);
  root.addEventListener('change', render);

  root.querySelector('[data-appeal-rephrase]')?.addEventListener('click', () => {
    variant = nextVariant(variant);
    render();
  });

  for (const button of root.querySelectorAll<HTMLButtonElement>('[data-appeal-copy]')) {
    button.addEventListener('click', async () => {
      const target = button.dataset.appealCopy === '2' ? box2 : box1;
      if (!target) return;
      const ok = await copyText(target.value);
      const original = t('appeal.copy');
      button.textContent = ok ? t('appeal.copied') : original;
      window.setTimeout(() => {
        button.textContent = original;
      }, 1600);
    });
  }

  render();
}

void mountAppealGenerator();
