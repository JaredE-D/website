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
  
  // Function to close mobile navigation
  function closeMobileNav() {
    if (navToggle && siteNav) {
      navToggle.setAttribute('aria-expanded', 'false');
      siteNav.classList.remove('nav-open');
      siteNav.setAttribute('data-collapsed', 'true');
    }
  }
  
  // Ensure menu is closed on page load
  if (navToggle && siteNav) {
    closeMobileNav();
    
    navToggle.addEventListener('click', function() {
      const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
      const newState = !isExpanded;
      navToggle.setAttribute('aria-expanded', newState);
      siteNav.classList.toggle('nav-open');
      siteNav.setAttribute('data-collapsed', !newState);
    });
    
    // Close navigation when any nav link is clicked (for mobile)
    const navLinks = siteNav.querySelectorAll('a');
    navLinks.forEach(link => {
      link.addEventListener('click', function() {
        if (window.innerWidth <= 768) {
          closeMobileNav();
        }
      });
    });
    
    // Mobile dropdown handling
    const dropdown = document.querySelector('.dropdown');
    const dropbtn = document.querySelector('.dropbtn');
    if (dropdown && dropbtn && window.innerWidth <= 768) {
      dropbtn.addEventListener('click', function(e) {
        e.preventDefault();
        const isExpanded = dropbtn.getAttribute('aria-expanded') === 'true';
        dropbtn.setAttribute('aria-expanded', !isExpanded);
        dropdown.setAttribute('aria-expanded', !isExpanded);
      });
    }
    
    // Close navigation when clicking outside on mobile
    document.addEventListener('click', function(e) {
      if (window.innerWidth <= 768) {
        if (!siteNav.contains(e.target) && !navToggle.contains(e.target)) {
          closeMobileNav();
        }
      }
    });
    
    // Close navigation when window is resized to desktop
    window.addEventListener('resize', function() {
      if (window.innerWidth > 768) {
        closeMobileNav();
      }
    });
  }
});

