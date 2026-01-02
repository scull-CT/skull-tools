// Initialize
let selectedImages = [];
const { jsPDF } = window.jspdf;

// DOM Elements
const dropZone = document.getElementById('dropZone');
const imageInput = document.getElementById('imageInput');
const imageGrid = document.getElementById('imageGrid');
const convertBtn = document.getElementById('convertBtn');
const clearBtn = document.getElementById('clearBtn');
const toast = document.getElementById('toast');

// Event Listeners
document.addEventListener('DOMContentLoaded', function() {
  // Theme Toggle
  const themeToggle = document.querySelector('.theme-toggle');
  themeToggle.addEventListener('click', toggleTheme);

  // Clear Button
  clearBtn.addEventListener('click', clearAllImages);

  // Drag and Drop
  ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
    dropZone.addEventListener(eventName, preventDefaults, false);
  });

  function preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
  }

  ['dragenter', 'dragover'].forEach(eventName => {
    dropZone.addEventListener(eventName, highlight, false);
  });

  ['dragleave', 'drop'].forEach(eventName => {
    dropZone.addEventListener(eventName, unhighlight, false);
  });

  dropZone.addEventListener('drop', handleDrop, false);

  // File Input Change
  imageInput.addEventListener('change', handleFileSelect);
});

// Functions
function toggleTheme() {
  document.body.classList.toggle('light-mode');
  const toggleCircle = document.querySelector('.toggle-circle');
  const body = document.body;
  
  if (body.classList.contains('light-mode')) {
    toggleCircle.style.transform = 'translateX(24px)';
    document.documentElement.style.setProperty('--dark', '#f8fafc');
    document.documentElement.style.setProperty('--light', '#0f172a');
    document.documentElement.style.setProperty('--dark-light', '#e2e8f0');
    document.documentElement.style.setProperty('--gray', '#94a3b8');
    document.documentElement.style.setProperty('--gray-light', '#475569');
  } else {
    toggleCircle.style.transform = 'translateX(0)';
    document.documentElement.style.setProperty('--dark', '#0f172a');
    document.documentElement.style.setProperty('--light', '#f8fafc');
    document.documentElement.style.setProperty('--dark-light', '#1e293b');
    document.documentElement.style.setProperty('--gray', '#64748b');
    document.documentElement.style.setProperty('--gray-light', '#e2e8f0');
  }
}

function highlight() {
  dropZone.classList.add('dragover');
}

function unhighlight() {
  dropZone.classList.remove('dragover');
}

function handleDrop(e) {
  const dt = e.dataTransfer;
  const files = dt.files;
  handleFiles(files);
}

function handleFileSelect(e) {
  const files = e.target.files;
  handleFiles(files);
}

function handleFiles(files) {
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    if (!file.type.match('image.*')) continue;
    
    const reader = new FileReader();
    reader.onload = function(e) {
      selectedImages.push({
        name: file.name,
        data: e.target.result,
        file: file
      });
      updateImageGrid();
    };
    reader.readAsDataURL(file);
  }
  
  showToast(`${files.length} image(s) added successfully!`);
}

function updateImageGrid() {
  if (selectedImages.length === 0) {
    imageGrid.innerHTML = `
      <div class="empty-state">
        <i class="fas fa-image"></i>
        <p>No images selected yet</p>
      </div>
    `;
    return;
  }

  imageGrid.innerHTML = '';
  selectedImages.forEach((image, index) => {
    const imageItem = document.createElement('div');
    imageItem.className = 'image-item';
    imageItem.innerHTML = `
      <img src="${image.data}" alt="${image.name}">
      <button class="remove-image" onclick="removeImage(${index})">
        <i class="fas fa-times"></i>
      </button>
      <div class="image-name">${image.name}</div>
    `;
    imageGrid.appendChild(imageItem);
  });
}

function removeImage(index) {
  selectedImages.splice(index, 1);
  updateImageGrid();
  showToast('Image removed');
}

function clearAllImages() {
  if (selectedImages.length === 0) {
    showToast('No images to clear', 'info');
    return;
  }
  
  if (confirm('Are you sure you want to clear all images?')) {
    selectedImages = [];
    imageInput.value = '';
    updateImageGrid();
    showToast('All images cleared');
  }
}

async function convertToPDF() {
  if (selectedImages.length === 0) {
    showToast('Please select at least one image', 'error');
    return;
  }

  // Show loading state
  convertBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Converting...';
  convertBtn.classList.add('loading');
  convertBtn.disabled = true;

  try {
    // Get settings
    const pageSize = document.getElementById('pageSize').value;
    const orientation = document.getElementById('orientation').value;
    const margin = parseInt(document.getElementById('margin').value);
    
    // Create PDF
    const pdf = new jsPDF({
      orientation: orientation === 'auto' ? 'p' : orientation[0],
      unit: 'mm',
      format: pageSize === 'fit' ? undefined : pageSize
    });

    // Add each image
    for (let i = 0; i < selectedImages.length; i++) {
      if (i > 0) pdf.addPage();
      
      const img = new Image();
      img.src = selectedImages[i].data;
      
      await new Promise(resolve => {
        img.onload = function() {
          const pageWidth = pdf.internal.pageSize.getWidth();
          const pageHeight = pdf.internal.pageSize.getHeight();
          
          let imgWidth = img.width;
          let imgHeight = img.height;
          
          // Calculate dimensions with margins
          const maxWidth = pageWidth - (margin * 2);
          const maxHeight = pageHeight - (margin * 2);
          
          // Maintain aspect ratio
          const ratio = Math.min(maxWidth / imgWidth, maxHeight / imgHeight);
          imgWidth = imgWidth * ratio;
          imgHeight = imgHeight * ratio;
          
          // Center the image
          const x = (pageWidth - imgWidth) / 2;
          const y = (pageHeight - imgHeight) / 2;
          
          pdf.addImage(img, 'JPEG', x, y, imgWidth, imgHeight);
          resolve();
        };
      });
    }

    // Save PDF
    pdf.save('converted-images.pdf');
    showToast('PDF created successfully!', 'success');
    
  } catch (error) {
    console.error('Error creating PDF:', error);
    showToast('Error creating PDF. Please try again.', 'error');
  } finally {
    // Reset button
    convertBtn.innerHTML = '<i class="fas fa-magic"></i> Convert to PDF';
    convertBtn.classList.remove('loading');
    convertBtn.disabled = false;
  }
}

function showToast(message, type = 'success') {
  toast.textContent = message;
  toast.className = 'toast';
  
  // Set color based on type
  if (type === 'error') {
    toast.style.background = 'var(--danger)';
  } else if (type === 'info') {
    toast.style.background = 'var(--primary)';
  } else {
    toast.style.background = 'var(--success)';
  }
  
  toast.classList.add('show');
  
  setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}