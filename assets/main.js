// Project "Read more" toggles and footer year.
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('[data-expandable]').forEach(function (project) {
    const expandBtn = project.querySelector('.expand-btn');
    if (!expandBtn) return;

    expandBtn.addEventListener('click', function () {
      const isExpanded = project.getAttribute('data-expanded') === 'true';
      project.setAttribute('data-expanded', String(!isExpanded));
      expandBtn.setAttribute('aria-expanded', String(!isExpanded));
      expandBtn.textContent = isExpanded ? 'Read more' : 'Read less';
    });
  });

  const yearSpan = document.getElementById('year');
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }
});
