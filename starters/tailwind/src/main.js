import './style.css';

// Themes and modes are attributes on <html>: the utilities read the tokens, so they follow.
for (const select of document.querySelectorAll('select[data-attribute]')) {
  select.value = document.documentElement.getAttribute(select.dataset.attribute) ?? select.value;
  select.addEventListener('change', () => {
    document.documentElement.setAttribute(select.dataset.attribute, select.value);
  });
}
