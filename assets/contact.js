// Keeps the email address out of the page source, where address-harvesting
// bots look for it. The address is put together from data attributes only in
// the browser: the link gets its mailto: when someone points at or focuses it,
// and any element marked data-email-text shows the address as text.
(function () {
  function address(element) {
    return element.dataset.user + '@' + element.dataset.domain;
  }

  document.querySelectorAll('a[data-user][data-domain]').forEach(function (link) {
    function useMailto() {
      link.href = 'mailto:' + address(link);
    }
    link.addEventListener('pointerenter', useMailto);
    link.addEventListener('focus', useMailto);
    link.addEventListener('click', useMailto);
    if (link.hasAttribute('data-email-text')) link.textContent = address(link);
  });
})();
