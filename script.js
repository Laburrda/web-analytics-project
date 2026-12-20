// Local data layer: GTM reads it later. Pushing here sends nothing to Google or Meta by itself.
window.dataLayer = window.dataLayer || [];

// --- CTA clicks: one push per real click, location taken from data-cta-location ---
document.querySelectorAll('.js-cta').forEach((cta) => {
  cta.addEventListener('click', () => {
    window.dataLayer.push({
      event: 'cta_click',
      cta_location: cta.dataset.ctaLocation
    });
    // Pre-select the matching option. Setting .checked from code fires no
    // input/change event, so this does NOT count as form_start.
    const option = document.getElementById('plan-' + cta.dataset.plan);
    if (option && !leadSent) option.checked = true;
  });
});

// --- FAQ (optional extension): push when a question is opened, never when closed ---
document.querySelectorAll('details[data-faq-id]').forEach((item) => {
  item.addEventListener('toggle', () => {
    if (item.open) {
      window.dataLayer.push({ event: 'faq_open', faq_id: item.dataset.faqId });
    }
  });
});

// --- Demo form ---
const form = document.getElementById('lead-form');
const emailInput = document.getElementById('email');
const terminSelect = document.getElementById('termin');
const submitBtn = document.getElementById('lead-submit');
const successMsg = document.getElementById('lead-success');

let formStarted = false; // form_start at most once per page view
let leadSent = false;    // lead_success at most once per page view

// form_start: first change of any field value in this page view
function onFirstInteraction() {
  if (formStarted) return;
  formStarted = true;
  window.dataLayer.push({ event: 'form_start', form_id: form.id });
}
form.addEventListener('input', onFirstInteraction);
form.addEventListener('change', onFirstInteraction);

function setError(field, message) {
  const errorEl = document.getElementById(field.id + '-error');
  errorEl.textContent = message;
  field.setAttribute('aria-invalid', message ? 'true' : 'false');
}

// Clear the error of a field as soon as the user fixes it
emailInput.addEventListener('input', () => setError(emailInput, ''));
terminSelect.addEventListener('change', () => setError(terminSelect, ''));

// Validation only: returns true/false, no side effects besides error messages
function validate() {
  let firstInvalid = null;
  const email = emailInput.value.trim();

  if (email === '') {
    setError(emailInput, 'Podaj adres e-mail.');
    firstInvalid = firstInvalid || emailInput;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    setError(emailInput, 'Adres e-mail wygląda na niepoprawny, np. test@example.com.');
    firstInvalid = firstInvalid || emailInput;
  } else {
    setError(emailInput, '');
  }

  if (terminSelect.value === '') {
    setError(terminSelect, 'Wybierz preferowany termin.');
    firstInvalid = firstInvalid || terminSelect;
  } else {
    setError(terminSelect, '');
  }

  if (firstInvalid) firstInvalid.focus(); // keyboard users land on the problem
  return firstInvalid === null;
}

form.addEventListener('submit', (event) => {
  event.preventDefault(); // no request to any server, nothing in the URL

  if (leadSent) return;      // second click after success does nothing
  if (!validate()) return;   // invalid data: errors shown, no success signal

  // --- confirmed demo success: the only place lead_success is pushed ---
  leadSent = true;
  submitBtn.disabled = true;
  successMsg.hidden = false;

  // Only the form id. Never field values (e-mail, choices) in the data layer.
  window.dataLayer.push({
    event: 'lead_success',
    form_id: form.id
  });
});

// --- Privacy settings: wired to Cookiebot in module 3 ---
document.getElementById('privacy-settings').addEventListener('click', () => {
  if (window.Cookiebot && typeof window.Cookiebot.renew === 'function') {
    window.Cookiebot.renew();
  }
});
