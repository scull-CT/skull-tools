// Image Compressor - Enhanced Version
document.addEventListener('DOMContentLoaded', function() {
  // Elements
  const imageInput = document.getElementById('imageInput');
  const dropZone = document.getElementById('dropZone');
  const previewImage = document.getElementById('previewImage');
  const previewContainer = document.getElementById('previewContainer');
  const emptyPreview = document.getElementById('emptyPreview');
  const qualityRange = document.getElementById('qualityRange');
  const qualityValue = document.getElementById('qualityValue');
  const compressBtn = document.getElementById('compressBtn');
  const downloadBtn = document.getElementById('downloadBtn');
  const themeToggle = document.getElementById('themeToggle');
  const fileCount = document.getElementById('fileCount');
  const clearAllBtn = document.getElementById('clearAllBtn');
  
  // Stats elements
  const originalSize = document.getElementById('originalSize');
  const compressedSize = document.getElementById('compressedSize');
  const savings = document.getElementById('savings');
  const dimensions = document.getElementById('dimensions');
  const originalGraph = document.getElementById('originalGraph');
  const compressedGraph = document.getElementById('compressedGraph');
  const originalValue = document.getElementById('originalValue');
  const compressedValue = document.getElementById('compressedValue');
  
  // State
  let originalImage = null;
  let originalFileSize = 0;
  let compressedBlob = null;
  let files = [];
  let theme = localStorage.getItem('theme') || 'dark';
  
  // Initialize
  initTheme();
  
  // ===== THEME TOGGLE =====
  function initTheme() {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }
  
  themeToggle.addEventListener('click', () => {
    theme = theme === 'dark' ? 'light' : 'dark';
    initTheme();
    showToast('Theme changed', 'success');
  });
  
  // ===== FILE HANDLING =====
  // Drag and drop
  dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('dragover');
    dropZone.innerHTML = `
      <div class="upload-icon">
        <i class="fas fa-cloud-upload-alt"></i>
      </div>
      <h4>Drop files here</h4>
    `;
  });
  
  dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('dragover');
    dropZone.innerHTML = `
      <div class="upload-icon">
        <i class="fas fa-file-upload"></i>
      </div>
      <h4>Drag & Drop Your Images</h4>
      <p>or click to browse files</p>
      <span class="file-limits">Max 20 MB per file</span>
    `;
  });
  
  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('dragover');
    if (e.dataTransfer.files.length) {
      Array.from(e.dataTransfer.files).forEach(file => handleImageUpload(file));
    }
  });
  
  // File input change
  imageInput.addEventListener('change', function(e) {
    Array.from(e.target.files).forEach(file => handleImageUpload(file));
  });
  
  // ===== IMAGE PROCESSING =====
  function handleImageUpload(file) {
    // Validate file type
    if (!file.type.match('image.*')) {
      showToast('Please upload an image file', 'error');
      return;
    }
    
    // Validate file size (max 20MB)
    if (file.size > 20 * 1024 * 1024) {
      showToast('File size too large. Max 20MB per file.', 'error');
      return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
      const img = new Image();
      img.onload = function() {
        files.push({
          file,
          dataUrl: e.target.result,
          image: img,
          originalSize: file.size,
          name: file.name,
          type: file.type,
          width: img.width,
          height: img.height
        });
        
        updateFileList();
        showPreview(img, file);
        updateStats();
        updateFileCount();
        
        showToast(`"${file.name}" uploaded successfully`, 'success');
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }
  
  function updateFileList() {
    const uploadedFiles = document.getElementById('uploadedFiles');
    uploadedFiles.innerHTML = files.map((file, index) => `
      <div class="file-item">
        <div class="file-icon">
          <i class="fas fa-file-image"></i>
        </div>
        <div class="file-info">
          <div class="file-name">${file.name}</div>
          <div class="file-size">${formatFileSize(file.originalSize)}</div>
        </div>
        <button class="btn-remove" onclick="removeFile(${index})">
          <i class="fas fa-times"></i>
        </button>
      </div>
    `).join('');
  }
  
  window.removeFile = function(index) {
    files.splice(index, 1);
    updateFileList();
    updateFileCount();
    
    if (files.length === 0) {
      resetPreview();
    } else {
      showPreview(files[0].image, files[0].file);
    }
    
    updateStats();
  };
  
  function showPreview(img, file) {
    emptyPreview.classList.add('hidden');
    previewImage.src = img.src;
    previewImage.style.display = 'block';
    
    // Update image info
    const imageInfo = document.getElementById('imageInfo');
    imageInfo.innerHTML = `
      <div class="info-item">
        <span class="info-label">Name</span>
        <span class="info-value">${file.name}</span>
      </div>
      <div class="info-item">
        <span class="info-label">Size</span>
        <span class="info-value">${formatFileSize(file.size)}</span>
      </div>
      <div class="info-item">
        <span class="info-label">Dimensions</span>
        <span class="info-value">${img.width} × ${img.height}</span>
      </div>
      <div class="info-item">
        <span class="info-label">Format</span>
        <span class="info-value">${file.type.split('/')[1].toUpperCase()}</span>
      </div>
    `;
  }
  
  function resetPreview() {
    emptyPreview.classList.remove('hidden');
    previewImage.style.display = 'none';
    document.getElementById('imageInfo').innerHTML = '';
  }
  
  // ===== COMPRESSION =====
  compressBtn.addEventListener('click', async function() {
    if (files.length === 0) {
      showToast('Please upload an image first', 'error');
      return;
    }
    
    showLoading();
    
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const quality = qualityRange.value / 100;
        
        // Update progress
        updateProgress((i / files.length) * 100);
        
        // Compress image
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        // Calculate new dimensions if resize is enabled
        let width = file.width;
        let height = file.height;
        
        if (document.getElementById('enableResize').checked) {
          const widthInput = document.getElementById('widthInput');
          const heightInput = document.getElementById('heightInput');
          
          if (widthInput.value) {
            const aspectRatio = file.height / file.width;
            width = parseInt(widthInput.value);
            height = Math.round(width * aspectRatio);
          } else if (heightInput.value) {
            const aspectRatio = file.width / file.height;
            height = parseInt(heightInput.value);
            width = Math.round(height * aspectRatio);
          }
        }
        
        canvas.width = width;
        canvas.height = height;
        
        // Draw image with settings
        ctx.drawImage(file.image, 0, 0, width, height);
        
        // Apply advanced settings if available
        applyAdvancedSettings(ctx, canvas);
        
        // Convert to blob
        const blob = await new Promise(resolve => {
          canvas.toBlob(resolve, 'image/jpeg', quality);
        });
        
        file.compressedBlob = blob;
        file.compressedSize = blob.size;
        file.compressedUrl = URL.createObjectURL(blob);
        
        // Update stats for this file
        updateStats();
      }
      
      updateProgress(100);
      hideLoading();
      
      // Enable download button
      downloadBtn.disabled = false;
      downloadBtn.innerHTML = `
        <i class="fas fa-download"></i> Download All
        <span class="download-size">${formatFileSize(files.reduce((sum, f) => sum + (f.compressedSize || 0), 0))}</span>
      `;
      
      showToast(`${files.length} image${files.length > 1 ? 's' : ''} compressed successfully`, 'success');
    } catch (error) {
      hideLoading();
      showToast('Compression failed: ' + error.message, 'error');
    }
  });
  
  function applyAdvancedSettings(ctx, canvas) {
    // Noise reduction
    const noiseReduction = document.getElementById('noiseReduction').value;
    if (noiseReduction > 0) {
      // Simple noise reduction implementation
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      const strength = noiseReduction / 100;
      
      for (let i = 0; i < data.length; i += 4) {
        // Simple blur effect for demonstration
        data[i] = data[i] * (1 - strength) + 128 * strength;
        data[i + 1] = data[i + 1] * (1 - strength) + 128 * strength;
        data[i + 2] = data[i + 2] * (1 - strength) + 128 * strength;
      }
      
      ctx.putImageData(imageData, 0, 0);
    }
    
    // Background color for transparent images
    const bgColor = document.getElementById('backgroundColor').value;
    if (bgColor !== '#ffffff') {
      ctx.globalCompositeOperation = 'destination-over';
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = 'source-over';
    }
  }
  
  // ===== DOWNLOAD =====
  downloadBtn.addEventListener('click', async function() {
    if (!files.some(f => f.compressedBlob)) {
      showToast('Please compress images first', 'error');
      return;
    }
    
    const format = document.getElementById('downloadFormat').value;
    
    if (format === 'zip') {
      await downloadAsZip();
    } else if (format === 'individual') {
      downloadIndividual();
    } else {
      showToast('PDF format coming soon!', 'info');
    }
  });
  
  async function downloadAsZip() {
    showLoading('Creating ZIP archive...');
    
    try {
      const zip = new JSZip();
      
      files.forEach((file, index) => {
        if (file.compressedBlob) {
          const extension = file.type.split('/')[1];
          zip.file(`compressed-${index + 1}-${file.name}`, file.compressedBlob);
        }
      });
      
      const content = await zip.generateAsync({ type: 'blob' });
      saveAs(content, 'compressed-images.zip');
      
      hideLoading();
      showToast('ZIP file downloaded successfully', 'success');
    } catch (error) {
      hideLoading();
      showToast('Failed to create ZIP file', 'error');
    }
  }
  
  function downloadIndividual() {
    files.forEach((file, index) => {
      if (file.compressedUrl) {
        const a = document.createElement('a');
        a.href = file.compressedUrl;
        a.download = `compressed-${file.name}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }
    });
    
    showToast('Files downloaded successfully', 'success');
  }
  
  // ===== STATISTICS =====
  function updateStats() {
    if (files.length === 0) {
      originalSize.textContent = '0 KB';
      compressedSize.textContent = '0 KB';
      savings.textContent = '0%';
      dimensions.textContent = '0×0';
      return;
    }
    
    const file = files[0]; // Show stats for first file
    const totalOriginal = files.reduce((sum, f) => sum + f.originalSize, 0);
    const totalCompressed = files.reduce((sum, f) => sum + (f.compressedSize || 0), 0);
    const totalSavings = totalCompressed > 0 ? 
      ((totalOriginal - totalCompressed) / totalOriginal * 100).toFixed(1) : 0;
    
    originalSize.textContent = formatFileSize(totalOriginal);
    compressedSize.textContent = totalCompressed > 0 ? formatFileSize(totalCompressed) : '0 KB';
    savings.textContent = totalCompressed > 0 ? `${totalSavings}%` : '0%';
    dimensions.textContent = `${file.width}×${file.height}`;
    
    // Update graph
    const maxSize = Math.max(totalOriginal, totalCompressed || 0);
    originalGraph.style.width = '100%';
    compressedGraph.style.width = totalCompressed > 0 ? 
      `${(totalCompressed / maxSize) * 100}%` : '0%';
    
    originalValue.textContent = formatFileSize(totalOriginal);
    compressedValue.textContent = totalCompressed > 0 ? formatFileSize(totalCompressed) : '0 KB';
  }
  
  function updateFileCount() {
    fileCount.textContent = files.length;
  }
  
  // ===== UTILITIES =====
  function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
  
  function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
      <div class="toast-content">
        <div class="toast-message">${message}</div>
      </div>
      <button class="btn-remove" onclick="this.parentElement.remove()">
        <i class="fas fa-times"></i>
      </button>
    `;
    
    const container = document.getElementById('toastContainer');
    container.appendChild(toast);
    
    setTimeout(() => {
      toast.style.animation = 'slideOutRight 0.3s ease-out';
      setTimeout(() => toast.remove(), 300);
    }, 5000);
  }
  
  function showLoading(message = 'Processing...') {
    const overlay = document.getElementById('loadingOverlay');
    overlay.classList.add('active');
    overlay.querySelector('p').textContent = message;
  }
  
  function hideLoading() {
    const overlay = document.getElementById('loadingOverlay');
    overlay.classList.remove('active');
    updateProgress(0);
  }
  
  function updateProgress(percent) {
    const progressBar = document.getElementById('progressBar');
    const progressText = document.getElementById('progressText');
    progressBar.style.width = `${percent}%`;
    progressText.textContent = `${Math.round(percent)}%`;
  }
  
  // ===== EVENT LISTENERS =====
  qualityRange.addEventListener('input', function() {
    qualityValue.textContent = `${this.value}%`;
  });
  
  clearAllBtn.addEventListener('click', function() {
    files = [];
    updateFileList();
    updateFileCount();
    resetPreview();
    updateStats();
    downloadBtn.disabled = true;
    showToast('All files cleared', 'info');
  });
  
  // Preset buttons
  document.querySelectorAll('.preset-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      qualityRange.value = this.dataset.quality;
      qualityValue.textContent = `${this.dataset.quality}%`;
    });
  });
  
  // Format options
  document.querySelectorAll('.format-option').forEach(option => {
    option.addEventListener('click', function() {
      document.querySelectorAll('.format-option').forEach(o => o.classList.remove('active'));
      this.classList.add('active');
    });
  });
  
  // Advanced settings toggle
  document.getElementById('toggleAdvanced').addEventListener('click', function() {
    const content = document.getElementById('advancedContent');
    content.classList.toggle('show');
    this.innerHTML = content.classList.contains('show') ? 
      '<i class="fas fa-chevron-up"></i>' : 
      '<i class="fas fa-chevron-down"></i>';
  });
  
  // Size presets
  document.querySelectorAll('.size-preset').forEach(preset => {
    preset.addEventListener('click', function() {
      const size = this.dataset.size;
      document.getElementById('widthInput').value = size;
      document.getElementById('heightInput').value = '';
      document.getElementById('enableResize').checked = true;
    });
  });
  
  // Initialize
  updateStats();
  updateFileCount();
  
  // Add slideOutRight animation
  const style = document.createElement('style');
  style.textContent = `
    @keyframes slideOutRight {
      from { transform: translateX(0); opacity: 1; }
      to { transform: translateX(100%); opacity: 0; }
    }
  `;
  document.head.appendChild(style);
});