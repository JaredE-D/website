// Project expansion functionality
document.addEventListener('DOMContentLoaded', function() {
  const projects = document.querySelectorAll('[data-expandable]');
  
  projects.forEach(project => {
    const expandBtn = project.querySelector('.expand-btn');
    if (!expandBtn) return;
    
    expandBtn.addEventListener('click', function(e) {
      e.stopPropagation(); // Prevent card click from firing
      const isExpanded = project.getAttribute('data-expanded') === 'true';
      
      if (isExpanded) {
        project.setAttribute('data-expanded', 'false');
        expandBtn.setAttribute('aria-expanded', 'false');
      } else {
        project.setAttribute('data-expanded', 'true');
        expandBtn.setAttribute('aria-expanded', 'true');
      }
    });
    
    // Optional: Make entire card clickable (uncomment if desired)
    // project.addEventListener('click', function(e) {
    //   if (e.target.closest('.expand-btn') || e.target.closest('a')) return;
    //   expandBtn.click();
    // });
  });
  
  // Set current year in footer
  const yearSpan = document.getElementById('year');
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }
  
  // Mobile navigation toggle
  const navToggle = document.getElementById('navToggle');
  const siteNav = document.getElementById('siteNav');
  
  if (navToggle && siteNav) {
    navToggle.addEventListener('click', function() {
      const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', !isExpanded);
      siteNav.classList.toggle('nav-open');
    });
  }
});

