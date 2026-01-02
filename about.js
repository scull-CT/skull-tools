// Image to PDF Converter - Main JavaScript
document.addEventListener('DOMContentLoaded', function() {
  // ===== DOM ELEMENTS =====
  const dropZone = document.getElementById('dropZone');
  const imageInput = document.getElementById('imageInput');
  const imageGrid = document.getElementById('imageGrid');
  const convertBtn = document.getElementById('convertBtn');
  const clearBtn = document.getElementById('clearBtn');
  const pageSize = document.getElementById('pageSize');
  const orientation = document.getElementById('orientation');
  const margin = document.getElementById('margin');
  const themeToggle = document.getElementById('themeToggle');
  const toast = document.getElementById('toast');

  // ===== STATE VARIABLES =====
  let images = [];
  let isConverting = false;

  // ===== THEME TOGGLE =====
  // Check for saved theme or prefer-color-scheme
  function initTheme() {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme === 'light' || (!savedTheme && !prefersDark)) {
      document.body.classList.add('light-mode');
    }
  }

  themeToggle.addEventListener('click', function() {
    document.body.classList.toggle('light-mode');
    const isLightMode = document.body.classList.contains('light-mode');
    localStorage.setItem('theme', isLightMode ? 'light' : 'dark');
    
    showToast(`Switched to ${isLightMode ? 'light' : 'dark'} mode`, 'info');
  });

  // ===== FILE HANDLING =====
  // Drag and drop functionality
  dropZone.addEventListener('dragover', function(e) {
    e.preventDefault();
    dropZone.classList.add('dragover');
    showToast('Drop your images here', 'info');
  });

  dropZone.addEventListener('dragleave', function(e) {
    e.preventDefault();
    dropZone.classList.remove('dragover');
  });

  dropZone.addEventListener('drop', function(e) {
    e.preventDefault();
    dropZone.classList.remove('dragover');
    
    const files = Array.from(e.dataTransfer.files);
    handleFiles(files);
  });

  // File input change
  imageInput.addEventListener('change', function(e) {
    const files = Array.from(e.target.files);
    handleFiles(files);
  });

  // Clear all images
  clearBtn.addEventListener('click', function() {
    if (images.length === 0) {
      showToast('No images to clear', 'info');
      return;
    }
    
    images = [];
    renderImageGrid();
    showToast('All images cleared', 'success');
  });

  // ===== IMAGE PROCESSING =====
  function handleFiles(files) {
    // Filter only image files
    const imageFiles = files.filter(file => file.type.startsWith('image/'));
    
    if (imageFiles.length === 0) {
      showToast('Please select image files only', 'error');
      return;
    }

    // Check file sizes (max 10MB per file)
    const oversizedFiles = imageFiles.filter(file => file.size > 10 * 1024 * 1024);
    if (oversizedFiles.length > 0) {
      showToast('Some files exceed 10MB limit and were skipped', 'warning');
    }

    // Process valid files
    const validFiles = imageFiles.filter(file => file.size <= 10 * 1024 * 1024);
    
    validFiles.forEach(file => {
      const reader = new FileReader();
      
      reader.onload = function(e) {
        const img = new Image();
        img.onload = function() {
          // Add image to array
          images.push({
            id: Date.now() + Math.random(),
            file: file,
            name: file.name,
            size: formatFileSize(file.size),
            type: file.type,
            width: img.width,
            height: img.height,
            dataUrl: e.target.result
          });
          
          renderImageGrid();
          
          if (images.length === 1) {
            showToast(`"${file.name}" uploaded successfully`, 'success');
          } else {
            showToast(`${validFiles.length} images uploaded`, 'success');
          }
        };
        img.onerror = function() {
          showToast(`Failed to load image: ${file.name}`, 'error');
        };
        img.src = e.target.result;
      };
      
      reader.onerror = function() {
        showToast(`Failed to read file: ${file.name}`, 'error');
      };
      
      reader.readAsDataURL(file);
    });
  }

  // ===== IMAGE GRID RENDERING =====
  function renderImageGrid() {
    if (images.length === 0) {
      imageGrid.innerHTML = `
        <div class="empty-state">
          <i class="fas fa-image"></i>
          <p>No images selected yet</p>
        </div>
      `;
      convertBtn.disabled = true;
      return;
    }
    
    convertBtn.disabled = false;
    
    imageGrid.innerHTML = images.map(image => `
      <div class="image-item" data-id="${image.id}">
        <img src="${image.dataUrl}" alt="${image.name}">
        <div class="image-overlay">
          <button class="remove-btn" onclick="removeImage('${image.id}')">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="image-name">${image.name}</div>
      </div>
    `).join('');
  }

  // Remove individual image (global function for onclick)
  window.removeImage = function(id) {
    images = images.filter(img => img.id !== id);
    renderImageGrid();
    showToast('Image removed', 'info');
  };

  // ===== PDF CONVERSION =====
  convertBtn.addEventListener('click', convertToPDF);

  function convertToPDF() {
    if (images.length === 0 || isConverting) {
      return;
    }

    isConverting = true;
    convertBtn.disabled = true;
    convertBtn.classList.add('loading');
    convertBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Converting...';

    try {
      // Create new PDF document
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF();
      
      // Get settings
      const pageSizeValue = pageSize.value;
      const orientationValue = orientation.value;
      const marginValue = parseInt(margin.value);
      
      // Set PDF properties
      pdf.setProperties({
        title: 'Converted PDF - SKULL X CORPORATION',
        subject: 'Images to PDF Conversion',
        creator: 'PDFMagic Converter',
        author: 'SKULL X CORPORATION'
      });
      
      // Process each image
      images.forEach((image, index) => {
        if (index > 0) {
          pdf.addPage();
        }
        
        // Calculate image dimensions based on settings
        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        
        let imgWidth = image.width;
        let imgHeight = image.height;
        
        // Apply orientation
        let isLandscape = orientationValue === 'landscape';
        if (orientationValue === 'auto') {
          isLandscape = image.width > image.height;
        }
        
        // Calculate dimensions with margin
        const availableWidth = pageWidth - (marginValue * 2);
        const availableHeight = pageHeight - (marginValue * 2);
        
        // Fit image to page while maintaining aspect ratio
        const widthRatio = availableWidth / imgWidth;
        const heightRatio = availableHeight / imgHeight;
        const ratio = Math.min(widthRatio, heightRatio);
        
        imgWidth = imgWidth * ratio;
        imgHeight = imgHeight * ratio;
        
        // Center image on page
        const x = (pageWidth - imgWidth) / 2;
        const y = (pageHeight - imgHeight) / 2;
        
        // Add image to PDF
        pdf.addImage(
          image.dataUrl,
          image.type.split('/')[1].toUpperCase(),
          x,
          y,
          imgWidth,
          imgHeight
        );
        
        // Add page number (optional)
        pdf.setFontSize(10);
        pdf.setTextColor(100);
        pdf.text(
          `Page ${index + 1} of ${images.length}`,
          pageWidth - marginValue - 30,
          pageHeight - marginValue + 10
        );
      });
      
      // Save PDF
      const fileName = images.length === 1 
        ? `converted-${images[0].name.replace(/\.[^/.]+$/, "")}.pdf`
        : `converted-images-${new Date().toISOString().slice(0,10)}.pdf`;
      
      pdf.save(fileName);
      
      showToast(`PDF created successfully! ${images.length} page${images.length > 1 ? 's' : ''}`, 'success');
      
    } catch (error) {
      console.error('PDF conversion error:', error);
      showToast('Failed to create PDF: ' + error.message, 'error');
    } finally {
      // Reset button state
      setTimeout(() => {
        isConverting = false;
        convertBtn.disabled = false;
        convertBtn.classList.remove('loading');
        convertBtn.innerHTML = '<i class="fas fa-magic"></i> Convert to PDF';
      }, 1000);
    }
  }

  // ===== UTILITY FUNCTIONS =====
  function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  function showToast(message, type = 'info') {
    // Clear any existing toast
    toast.className = 'toast';
    toast.textContent = '';
    
    // Create toast content
    const icon = type === 'success' ? 'check-circle' : 
                 type === 'error' ? 'exclamation-circle' : 
                 type === 'warning' ? 'exclamation-triangle' : 'info-circle';
    
    toast.innerHTML = `
      <i class="fas fa-${icon}"></i>
      <span>${message}</span>
    `;
    
    // Add type class
    toast.classList.add(type, 'show');
    
    // Auto-hide after 3 seconds
    setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  }

  // ===== PROGRESS BAR FUNCTIONS =====
  function showProgressBar() {
    const progressBar = document.querySelector('.progress-bar');
    if (!progressBar) {
      const bar = document.createElement('div');
      bar.className = 'progress-bar';
      bar.innerHTML = '<div class="progress-fill" id="progressFill"></div>';
      convertBtn.insertAdjacentElement('afterend', bar);
    }
  }

  function updateProgressBar(percent) {
    const progressFill = document.getElementById('progressFill');
    if (progressFill) {
      progressFill.style.width = percent + '%';
    }
  }

  function hideProgressBar() {
    const progressBar = document.querySelector('.progress-bar');
    if (progressBar) {
      progressBar.remove();
    }
  }

  // ===== KEYBOARD SHORTCUTS =====
  document.addEventListener('keydown', function(e) {
    // Ctrl/Cmd + O to open file dialog
    if ((e.ctrlKey || e.metaKey) && e.key === 'o') {
      e.preventDefault();
      imageInput.click();
    }
    
    // Ctrl/Cmd + Delete to clear all
    if ((e.ctrlKey || e.metaKey) && e.key === 'Delete') {
      e.preventDefault();
      clearBtn.click();
    }
    
    // Ctrl/Cmd + Enter to convert
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      if (!convertBtn.disabled) {
        convertBtn.click();
      }
    }
    
    // Escape to close toast
    if (e.key === 'Escape' && toast.classList.contains('show')) {
      toast.classList.remove('show');
    }
  });

  // ===== PWA SUPPORT =====
  // Check if we're running as PWA
  if (window.matchMedia('(display-mode: standalone)').matches) {
    document.body.classList.add('pwa-mode');
  }

  // ===== SERVICE WORKER REGISTRATION =====
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
      navigator.serviceWorker.register('/sw.js').then(function(registration) {
        console.log('ServiceWorker registration successful with scope: ', registration.scope);
      }, function(err) {
        console.log('ServiceWorker registration failed: ', err);
      });
    });
  }

  // ===== OFFLINE DETECTION =====
  window.addEventListener('online', function() {
    showToast('You are back online', 'success');
  });

  window.addEventListener('offline', function() {
    showToast('You are offline. Some features may not work.', 'warning');
  });

  // ===== INITIALIZATION =====
  function init() {
    initTheme();
    renderImageGrid();
    
    // Add loading animation to convert button
    const style = document.createElement('style');
    style.textContent = `
      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
      
      .fa-spinner {
        animation: spin 1s linear infinite;
      }
      
      .loading {
        opacity: 0.7;
        pointer-events: none;
      }
      
      .pwa-mode .navbar {
        padding-top: env(safe-area-inset-top);
      }
    `;
    document.head.appendChild(style);
    
    // Check URL parameters for auto-upload
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.has('demo')) {
      // Load demo images
      loadDemoImages();
    }
    
    console.log('PDFMagic initialized successfully!');
  }

  // ===== DEMO FUNCTION =====
  function loadDemoImages() {
    const demoImages = [
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400&h=300&fit=crop',
      'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=400&h=300&fit=crop',
      'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w-400&h=300&fit=crop'
    ];
    
    let loadedCount = 0;
    
    demoImages.forEach((url, index) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = function() {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);
        
        const dataUrl = canvas.toDataURL('image/jpeg');
        
        images.push({
          id: Date.now() + Math.random(),
          file: { name: `demo-${index + 1}.jpg`, size: 1024 * 1024, type: 'image/jpeg' },
          name: `demo-${index + 1}.jpg`,
          size: '1 MB',
          type: 'image/jpeg',
          width: img.width,
          height: img.height,
          dataUrl: dataUrl
        });
        
        loadedCount++;
        
        if (loadedCount === demoImages.length) {
          renderImageGrid();
          showToast('Demo images loaded. Try converting to PDF!', 'info');
        }
      };
      
      img.onerror = function() {
        console.warn('Failed to load demo image:', url);
      };
      
      img.src = url + '&w=400&h=300&fit=crop';
    });
  }

  // ===== ERROR HANDLING =====
  window.onerror = function(message, source, lineno, colno, error) {
    console.error('Global error:', { message, source, lineno, colno, error });
    showToast('An error occurred. Please try again.', 'error');
    return true;
  };

  window.onunhandledrejection = function(event) {
    console.error('Unhandled promise rejection:', event.reason);
    showToast('Something went wrong. Please refresh the page.', 'error');
  };

  // ===== EXPORT FUNCTIONS FOR DEBUGGING =====
  window.PDFMagic = {
    getImages: () => images,
    clearImages: () => {
      images = [];
      renderImageGrid();
    },
    addImage: (file) => {
      const files = [file];
      handleFiles(files);
    },
    showToast: showToast
  };

  // Initialize the application
  init();
});

// ===== GLOBAL HELPER FUNCTIONS =====
// Format bytes to human readable format
function formatBytes(bytes, decimals = 2) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

// Download file helper
function downloadFile(data, filename, type) {
  const file = new Blob([data], { type: type });
  const a = document.createElement('a');
  const url = URL.createObjectURL(file);
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }, 0);
}

// Image optimization helper
function optimizeImage(imageDataUrl, quality = 0.8, maxWidth = 1920) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = function() {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;
      
      // Resize if too large
      if (width > maxWidth) {
        height = (height * maxWidth) / width;
        width = maxWidth;
      }
      
      canvas.width = width;
      canvas.height = height;
      
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      
      // Convert to JPEG with specified quality
      const optimizedDataUrl = canvas.toDataURL('image/jpeg', quality);
      resolve(optimizedDataUrl);
    };
    
    img.onerror = reject;
    img.src = imageDataUrl;
  });
}

// ===== POLYFILLS FOR OLDER BROWSERS =====
// Object.assign polyfill
if (typeof Object.assign !== 'function') {
  Object.assign = function(target) {
    if (target == null) {
      throw new TypeError('Cannot convert undefined or null to object');
    }
    
    var to = Object(target);
    
    for (var index = 1; index < arguments.length; index++) {
      var nextSource = arguments[index];
      
      if (nextSource != null) {
        for (var nextKey in nextSource) {
          if (Object.prototype.hasOwnProperty.call(nextSource, nextKey)) {
            to[nextKey] = nextSource[nextKey];
          }
        }
      }
    }
    return to;
  };
}

// Array.from polyfill
if (!Array.from) {
  Array.from = (function () {
    var toStr = Object.prototype.toString;
    var isCallable = function (fn) {
      return typeof fn === 'function' || toStr.call(fn) === '[object Function]';
    };
    var toInteger = function (value) {
      var number = Number(value);
      if (isNaN(number)) { return 0; }
      if (number === 0 || !isFinite(number)) { return number; }
      return (number > 0 ? 1 : -1) * Math.floor(Math.abs(number));
    };
    var maxSafeInteger = Math.pow(2, 53) - 1;
    var toLength = function (value) {
      var len = toInteger(value);
      return Math.min(Math.max(len, 0), maxSafeInteger);
    };

    return function from(arrayLike/*, mapFn, thisArg */) {
      var C = this;
      var items = Object(arrayLike);

      if (arrayLike == null) {
        throw new TypeError('Array.from requires an array-like object - not null or undefined');
      }

      var mapFn = arguments.length > 1 ? arguments[1] : void undefined;
      var T;
      if (typeof mapFn !== 'undefined') {
        if (!isCallable(mapFn)) {
          throw new TypeError('Array.from: when provided, the second argument must be a function');
        }

        if (arguments.length > 2) {
          T = arguments[2];
        }
      }

      var len = toLength(items.length);
      var A = isCallable(C) ? Object(new C(len)) : new Array(len);

      var k = 0;
      var kValue;
      while (k < len) {
        kValue = items[k];
        if (mapFn) {
          A[k] = typeof T === 'undefined' ? mapFn(kValue, k) : mapFn.call(T, kValue, k);
        } else {
          A[k] = kValue;
        }
        k += 1;
      }

      A.length = len;
      return A;
    };
  }());
}