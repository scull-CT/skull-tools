// All Tools Page JavaScript
document.addEventListener('DOMContentLoaded', function() {
  // ===== DOM ELEMENTS =====
  const themeToggle = document.getElementById('themeToggle');
  const mobileThemeToggle = document.getElementById('mobileThemeToggle');
  const mobileMenuToggle = document.getElementById('mobileMenuToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  const searchInput = document.getElementById('searchInput');
  const filterButtons = document.querySelectorAll('.filter-btn');
  const toolsGrid = document.getElementById('toolsGrid');
  const toolCount = document.getElementById('toolCount');
  const loadMoreBtn = document.getElementById('loadMoreBtn');
  const suggestForm = document.getElementById('suggestForm');
  const toastContainer = document.getElementById('toastContainer');

  // ===== SAMPLE TOOLS DATA =====
  const allTools = [
    {
      id: 1,
      name: 'Image Compressor',
      description: 'Reduce image file size without losing quality',
      category: 'image',
      icon: 'fas fa-compress-alt',
      tags: ['Images', 'Optimization', 'WebP'],
      link: 'index.html',
      featured: true,
      users: '500K+'
    },
    {
      id: 2,
      name: 'Image to PDF',
      description: 'Convert multiple images to PDF documents',
      category: 'pdf',
      icon: 'fas fa-file-pdf',
      tags: ['PDF', 'Conversion', 'Images'],
      link: '#',
      featured: true,
      users: '300K+'
    },
    {
      id: 3,
      name: 'Icon Maker',
      description: 'Create custom icons from images in multiple formats',
      category: 'image',
      icon: 'fas fa-icons',
      tags: ['Icons', 'Design', 'SVG'],
      link: '#',
      featured: false,
      users: '200K+'
    },
    {
      id: 4,
      name: 'Video Compressor',
      description: 'Reduce video file size while maintaining quality',
      category: 'video',
      icon: 'fas fa-video',
      tags: ['Video', 'Compression', 'MP4'],
      link: '#',
      featured: false,
      users: '150K+'
    },
    {
      id: 5,
      name: 'Audio Converter',
      description: 'Convert audio files between different formats',
      category: 'audio',
      icon: 'fas fa-music',
      tags: ['Audio', 'Conversion', 'MP3'],
      link: '#',
      featured: false,
      users: '100K+'
    },
    {
      id: 6,
      name: 'PDF Merger',
      description: 'Merge multiple PDF files into one document',
      category: 'pdf',
      icon: 'fas fa-file-archive',
      tags: ['PDF', 'Merge', 'Documents'],
      link: '#',
      featured: false,
      users: '250K+'
    },
    {
      id: 7,
      name: 'QR Code Generator',
      description: 'Create custom QR codes for URLs and text',
      category: 'text',
      icon: 'fas fa-qrcode',
      tags: ['QR Code', 'Generator', 'Sharing'],
      link: '#',
      featured: false,
      users: '180K+'
    },
    {
      id: 8,
      name: 'Color Picker',
      description: 'Extract colors from images and create palettes',
      category: 'image',
      icon: 'fas fa-eye-dropper',
      tags: ['Colors', 'Design', 'Palette'],
      link: '#',
      featured: false,
      users: '120K+'
    },
    {
      id: 9,
      name: 'Text to Speech',
      description: 'Convert text to natural sounding speech',
      category: 'audio',
      icon: 'fas fa-volume-up',
      tags: ['Audio', 'Text', 'Speech'],
      link: '#',
      featured: false,
      users: '90K+'
    },
    {
      id: 10,
      name: 'Password Generator',
      description: 'Generate secure random passwords',
      category: 'developer',
      icon: 'fas fa-key',
      tags: ['Security', 'Passwords', 'Generator'],
      link: '#',
      featured: false,
      users: '400K+'
    },
    {
      id: 11,
      name: 'JSON Formatter',
      description: 'Format and validate JSON data',
      category: 'developer',
      icon: 'fas fa-code',
      tags: ['JSON', 'Developer', 'Formatter'],
      link: '#',
      featured: false,
      users: '220K+'
    },
    {
      id: 12,
      name: 'Image Resizer',
      description: 'Resize images to specific dimensions',
      category: 'image',
      icon: 'fas fa-expand-arrows-alt',
      tags: ['Images', 'Resize', 'Dimensions'],
      link: '#',
      featured: false,
      users: '170K+'
    }
  ];

  // ===== STATE VARIABLES =====
  let currentFilter = 'all';
  let currentSearch = '';
  let displayedTools = 6;
  let filteredTools = [...allTools];

  // ===== THEME TOGGLE =====
  function initTheme() {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme === 'light' || (!savedTheme && !prefersDark)) {
      document.body.classList.add('light-mode');
    }
  }

  themeToggle.addEventListener('click', toggleTheme);
  mobileThemeToggle.addEventListener('click', toggleTheme);

  function toggleTheme() {
    document.body.classList.toggle('light-mode');
    const isLightMode = document.body.classList.contains('light-mode');
    localStorage.setItem('theme', isLightMode ? 'light' : 'dark');
    showToast(`Switched to ${isLightMode ? 'light' : 'dark'} mode`, 'info');
  }

  // ===== MOBILE MENU =====
  mobileMenuToggle.addEventListener('click', () => {
    mobileMenu.classList.toggle('show');
  });

  // Close mobile menu when clicking outside
  document.addEventListener('click', (e) => {
    if (!mobileMenu.contains(e.target) && !mobileMenuToggle.contains(e.target)) {
      mobileMenu.classList.remove('show');
    }
  });

  // ===== FILTER AND SEARCH =====
  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      // Remove active class from all buttons
      filterButtons.forEach(b => b.classList.remove('active'));
      // Add active class to clicked button
      btn.classList.add('active');
      // Set current filter
      currentFilter = btn.dataset.filter;
      // Filter and display tools
      filterTools();
    });
  });

  searchInput.addEventListener('input', (e) => {
    currentSearch = e.target.value.toLowerCase();
    filterTools();
  });

  function filterTools() {
    filteredTools = allTools.filter(tool => {
      // Apply search filter
      const matchesSearch = 
        tool.name.toLowerCase().includes(currentSearch) ||
        tool.description.toLowerCase().includes(currentSearch) ||
        tool.tags.some(tag => tag.toLowerCase().includes(currentSearch));
      
      // Apply category filter
      const matchesCategory = currentFilter === 'all' || tool.category === currentFilter;
      
      return matchesSearch && matchesCategory;
    });
    
    updateToolCount();
    renderToolsGrid();
  }

  // ===== RENDER TOOLS GRID =====
  function renderToolsGrid() {
    const toolsToShow = filteredTools.slice(0, displayedTools);
    
    toolsGrid.innerHTML = toolsToShow.map(tool => `
      <div class="tool-card" data-category="${tool.category}">
        <div class="tool-icon">
          <i class="${tool.icon}"></i>
        </div>
        <h3>${tool.name}</h3>
        <p>${tool.description}</p>
        <div class="tags">
          ${tool.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
        </div>
        <a href="${tool.link}" class="action-btn">
          <span>Use Tool</span>
          <i class="fas fa-arrow-right"></i>
        </a>
      </div>
    `).join('');
    
    // Update load more button visibility
    loadMoreBtn.style.display = displayedTools >= filteredTools.length ? 'none' : 'block';
  }

  // ===== LOAD MORE =====
  loadMoreBtn.addEventListener('click', () => {
    displayedTools += 6;
    renderToolsGrid();
  });

  // ===== UPDATE TOOL COUNT =====
  function updateToolCount() {
    const count = filteredTools.length;
    toolCount.textContent = `${count} Tool${count !== 1 ? 's' : ''} Available`;
  }

  // ===== SUGGEST FORM =====
  suggestForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const toolName = document.getElementById('toolName').value;
    const toolDescription = document.getElementById('toolDescription').value;
    const toolCategory = document.getElementById('toolCategory').value;
    const userEmail = document.getElementById('userEmail').value;
    
    // In a real app, you would send this data to a server
    console.log('Tool Suggestion:', {
      name: toolName,
      description: toolDescription,
      category: toolCategory,
      email: userEmail,
      timestamp: new Date().toISOString()
    });
    
    // Show success message
    showToast('Thanks for your suggestion! We\'ll review it soon.', 'success');
    
    // Reset form
    this.reset();
    
    // Close mobile menu if open
    mobileMenu.classList.remove('show');
  });

  // ===== TOAST NOTIFICATION =====
  function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <i class="fas fa-${type === 'success' ? 'check-circle' : 
                         type === 'error' ? 'exclamation-circle' : 
                         type === 'warning' ? 'exclamation-triangle' : 'info-circle'}"></i>
      <div class="toast-content">
        <div class="toast-message">${message}</div>
      </div>
    `;
    
    toastContainer.appendChild(toast);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
      toast.style.animation = 'slideOutRight 0.3s ease-out';
      setTimeout(() => toast.remove(), 300);
    }, 5000);
    
    // Add slideOutRight animation if not present
    if (!document.querySelector('#toastAnimations')) {
      const style = document.createElement('style');
      style.id = 'toastAnimations';
      style.textContent = `
        @keyframes slideOutRight {
          from { transform: translateX(0); opacity: 1; }
          to { transform: translateX(100%); opacity: 0; }
        }
      `;
      document.head.appendChild(style);
    }
  }

  // ===== CATEGORY CARDS =====
  document.querySelectorAll('.category-card').forEach(card => {
    card.addEventListener('click', function(e) {
      e.preventDefault();
      const category = this.dataset.category;
      
      // Find and click the corresponding filter button
      const filterBtn = document.querySelector(`.filter-btn[data-filter="${category}"]`);
      if (filterBtn) {
        filterButtons.forEach(b => b.classList.remove('active'));
        filterBtn.classList.add('active');
        currentFilter = category;
        filterTools();
        
        // Scroll to tools section
        document.querySelector('.tools-section').scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });

  // ===== KEYBOARD SHORTCUTS =====
  document.addEventListener('keydown', function(e) {
    // Ctrl/Cmd + K to focus search
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      searchInput.focus();
    }
    
    // Escape to clear search and close menu
    if (e.key === 'Escape') {
      searchInput.value = '';
      currentSearch = '';
      filterTools();
      mobileMenu.classList.remove('show');
    }
  });

  // ===== INITIALIZATION =====
  function init() {
    initTheme();
    filterTools();
    
    // Add particles animation
    createParticles();
    
    console.log('All Tools page initialized successfully!');
  }

  // ===== PARTICLES ANIMATION =====
  function createParticles() {
    const particlesContainer = document.getElementById('particles');
    if (!particlesContainer) return;
    
    const colors = [
      'rgba(139, 92, 246, 0.05)',
      'rgba(16, 185, 129, 0.05)',
      'rgba(245, 158, 11, 0.05)'
    ];
    
    for (let i = 0; i < 50; i++) {
      const particle = document.createElement('div');
      particle.style.position = 'absolute';
      particle.style.width = Math.random() * 3 + 1 + 'px';
      particle.style.height = particle.style.width;
      particle.style.background = colors[Math.floor(Math.random() * colors.length)];
      particle.style.borderRadius = '50%';
      particle.style.left = Math.random() * 100 + '%';
      particle.style.top = Math.random() * 100 + '%';
      particle.style.animation = `float ${Math.random() * 10 + 10}s infinite linear`;
      
      particlesContainer.appendChild(particle);
    }
  }

  // ===== SMOOTH SCROLL =====
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (href === '#') return;
      
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
        
        // Close mobile menu if open
        mobileMenu.classList.remove('show');
      }
    });
  });

  // Initialize the application
  init();
});