// DOM Elements
const themeToggle = document.getElementById('themeToggle');
const backToTopBtn = document.getElementById('backToTop');
const searchInput = document.getElementById('searchInput');
const toolCards = document.querySelectorAll('.tool-card');
const categoryCards = document.querySelectorAll('.category-card');

// Theme Toggle
themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('light-mode');
  
  // Save preference to localStorage
  const isLightMode = document.body.classList.contains('light-mode');
  localStorage.setItem('theme', isLightMode ? 'light' : 'dark');
});

// Load saved theme
const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'light') {
  document.body.classList.add('light-mode');
}

// Back to Top Button
window.addEventListener('scroll', () => {
  if (window.pageYOffset > 300) {
    backToTopBtn.classList.add('visible');
  } else {
    backToTopBtn.classList.remove('visible');
  }
});

backToTopBtn.addEventListener('click', () => {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
});

// Search Functionality
searchInput.addEventListener('input', (e) => {
  const searchTerm = e.target.value.toLowerCase();
  
  toolCards.forEach(card => {
    const title = card.querySelector('.card-title').textContent.toLowerCase();
    const desc = card.querySelector('.card-desc').textContent.toLowerCase();
    const tag = card.querySelector('.card-tag').textContent.toLowerCase();
    
    if (title.includes(searchTerm) || desc.includes(searchTerm) || tag.includes(searchTerm)) {
      card.style.display = 'block';
    } else {
      card.style.display = 'none';
    }
  });
});

// Tool Card Hover Effects
toolCards.forEach(card => {
  card.addEventListener('mouseenter', () => {
    card.style.transform = 'translateY(-10px)';
  });
  
  card.addEventListener('mouseleave', () => {
    card.style.transform = 'translateY(0)';
  });
  
  // Favorite button functionality
  const favBtn = card.querySelector('.fa-star').closest('.card-action-btn');
  if (favBtn) {
    favBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      favBtn.querySelector('i').classList.toggle('fas');
      favBtn.querySelector('i').classList.toggle('far');
      
      // Add a visual effect
      favBtn.style.transform = 'scale(1.2)';
      setTimeout(() => {
        favBtn.style.transform = 'scale(1)';
      }, 300);
    });
  }
});

// Category Filtering
categoryCards.forEach(card => {
  card.addEventListener('click', () => {
    const category = card.getAttribute('data-category');
    
    // Show only tools from selected category
    toolCards.forEach(toolCard => {
      if (toolCard.getAttribute('data-category') === category) {
        toolCard.style.display = 'block';
        toolCard.style.animation = 'none';
        setTimeout(() => {
          toolCard.style.animation = 'fadeIn 0.5s';
        }, 10);
      } else {
        toolCard.style.display = 'none';
      }
    });
    
    // Add active class to selected category
    categoryCards.forEach(c => c.classList.remove('active'));
    card.classList.add('active');
  });
});

// Mobile Menu Toggle
const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
const navLinks = document.querySelector('.nav-links');
const navActions = document.querySelector('.nav-actions');

mobileMenuBtn.addEventListener('click', () => {
  // Create mobile menu if it doesn't exist
  let mobileMenu = document.querySelector('.mobile-menu');
  
  if (!mobileMenu) {
    mobileMenu = document.createElement('div');
    mobileMenu.className = 'mobile-menu';
    mobileMenu.style.cssText = `
      position: fixed;
      top: 70px;
      left: 0;
      right: 0;
      background: var(--dark);
      padding: 20px;
      z-index: 1000;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
      border-top: 1px solid rgba(255, 255, 255, 0.1);
      display: flex;
      flex-direction: column;
      gap: 20px;
    `;
    
    // Clone and add nav links
    const clonedLinks = navLinks.cloneNode(true);
    clonedLinks.style.display = 'flex';
    clonedLinks.style.flexDirection = 'column';
    clonedLinks.style.gap = '15px';
    
    // Clone and add nav actions
    const clonedActions = navActions.cloneNode(true);
    clonedActions.style.display = 'flex';
    clonedActions.style.flexDirection = 'column';
    clonedActions.style.gap = '15px';
    
    mobileMenu.appendChild(clonedLinks);
    mobileMenu.appendChild(clonedActions);
    document.body.appendChild(mobileMenu);
    
    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (!mobileMenu.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
        mobileMenu.remove();
      }
    });
  } else {
    mobileMenu.remove();
  }
});
function goToTools() {
  document.getElementById("tools-section").scrollIntoView({
    behavior: "smooth"
  });
}
function closeAd(){
  document.querySelector('.ad-container').style.display = 'none';
  document.body.style.paddingBottom = '0';
}
// Add CSS animation
const style = document.createElement('style');
style.textContent = `
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }
  
  .tool-card {
    animation: fadeIn 0.5s ease;
  }
  
  .category-card.active {
    background: var(--primary);
    color: white;
  }
  
  .category-card.active .category-icon {
    background: rgba(255, 255, 255, 0.2);
    color: white;
  }
  
  .category-card.active h3,
  .category-card.active p {
    color: white;
  }
`;
document.head.appendChild(style);