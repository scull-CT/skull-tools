// Initialize variables
let uploadedImages = [];
let selectedSizes = [16, 32, 48];
let currentFormat = 'ico';
let generatedIcons = [];
let currentImage = null;

// DOM Elements
const imageInput = document.getElementById('imageInput');
const dropZone = document.getElementById('dropZone');
const uploadedImagesContainer = document.getElementById('uploadedImages');
const imagePreview = document.getElementById('imagePreview');
const emptyPreview = document.getElementById('emptyPreview');
const imageInfo = document.getElementById('imageInfo');
const clearPreviewBtn = document.getElementById('clearPreviewBtn');
const emptyIconPreview = document.getElementById('emptyIconPreview');
const iconPreviewGrid = document.getElementById('iconPreviewGrid');
const convertBtn = document.getElementById('convertBtn');
const downloadBtn = document.getElementById('downloadBtn');
const themeToggle = document.getElementById('themeToggle');
const toast = document.getElementById('toast');
const formatTabs = document.querySelectorAll('.format-tab');
const selectedSizesCount = document.getElementById('selectedSizesCount');
const sizeOptions = document.querySelectorAll('.size-option input[type="checkbox"]');
const presetBtns = document.querySelectorAll('.preset-btn');
const copyIconBtn = document.getElementById('copyIconBtn');

// Settings Elements
const qualitySlider = document.getElementById('quality');
const qualityValue = document.getElementById('qualityValue');
const backgroundColor = document.getElementById('backgroundColor');
const colorValue = document.querySelector('.color-value');
const cropMode = document.getElementById('cropMode');
const borderRadiusSlider = document.getElementById('borderRadius');
const borderRadiusValue = document.getElementById('borderRadiusValue');

// Download Options
const downloadModeRadios = document.querySelectorAll('input[name="downloadMode"]');
const downloadInfo = document.getElementById('downloadInfo');

// Initialize
document.addEventListener('DOMContentLoaded', function() {
  // Load theme
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'light') {
    document.body.classList.add('light-mode');
  }
  
  // Set up event listeners
  setupEventListeners();
  
  // Update selected sizes count
  updateSelectedSizesCount();
});

// Setup Event Listeners
function setupEventListeners() {
  // File input events
  imageInput.addEventListener('change', handleFileSelect);
  
  // Drag and drop events
  ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
    dropZone.addEventListener(eventName, preventDefaults, false);
    document.body.addEventListener(eventName, preventDefaults, false);
  });
  
  ['dragenter', 'dragover'].forEach(eventName => {
    dropZone.addEventListener(eventName, highlight, false);
  });
  
  ['dragleave', 'drop'].forEach(eventName => {
    dropZone.addEventListener(eventName, unhighlight, false);
  });
  
  dropZone.addEventListener('drop', handleDrop, false);
  
  // Clear preview button
  clearPreviewBtn.addEventListener('click', clearAllImages);
  
  // Format tabs
  formatTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const format = tab.getAttribute('data-format');
      switchFormat(format);
    });
  });
  
  // Size options
  sizeOptions.forEach(option => {
    option.addEventListener('change', updateSelectedSizes);
  });
  
  // Preset buttons
  presetBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const preset = btn.getAttribute('data-preset');
      applySizePreset(preset);
    });
  });
  
  // Settings sliders
  qualitySlider.addEventListener('input', () => {
    qualityValue.textContent = `${qualitySlider.value}%`;
  });
  
  backgroundColor.addEventListener('input', () => {
    colorValue.textContent = backgroundColor.value.toUpperCase();
  });
  
  borderRadiusSlider.addEventListener('input', () => {
    borderRadiusValue.textContent = `${borderRadiusSlider.value}%`;
  });
  
  // Convert button
  convertBtn.addEventListener('click', convertToIcons);
  
  // Download button
  downloadBtn.addEventListener('click', downloadIcons);
  
  // Copy icon button
  copyIconBtn.addEventListener('click', copyIconToClipboard);
  
  // Theme toggle
  themeToggle.addEventListener('click', toggleTheme);
  
  // Download mode change
  downloadModeRadios.forEach(radio => {
    radio.addEventListener('change', updateDownloadInfo);
  });
}

// Drag and Drop Functions
function preventDefaults(e) {
  e.preventDefault();
  e.stopPropagation();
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
  for (let file of files) {
    if (!file.type.match('image.*')) {
      showToast(`${file.name} is not an image file`, 'error');
      continue;
    }
    
    // Check file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      showToast(`${file.name} is too large (max 10MB)`, 'error');
      continue;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
      const imageData = {
        name: file.name,
        size: file.size,
        type: file.type,
        data: e.target.result,
        file: file
      };
      
      uploadedImages.push(imageData);
      updateUploadedImages();
      previewImage(imageData);
    };
    reader.readAsDataURL(file);
  }
}

// Update uploaded images list
function updateUploadedImages() {
  uploadedImagesContainer.innerHTML = '';
  
  uploadedImages.forEach((image, index) => {
    const imageElement = document.createElement('div');
    imageElement.className = 'uploaded-image';
    imageElement.innerHTML = `
      <img src="${image.data}" alt="${image.name}">
      <button class="remove-image" onclick="removeImage(${index})">
        <i class="fas fa-times"></i>
      </button>
    `;
    uploadedImagesContainer.appendChild(imageElement);
  });
}

// Remove image from list
function removeImage(index) {
  uploadedImages.splice(index, 1);
  updateUploadedImages();
  
  if (uploadedImages.length === 0) {
    clearPreview();
  } else {
    previewImage(uploadedImages[uploadedImages.length - 1]);
  }
  
  showToast('Image removed', 'info');
}

// Preview image
function previewImage(imageData) {
  emptyPreview.style.display = 'none';
  imagePreview.innerHTML = '';
  imageInfo.innerHTML = '';
  
  // Create image element
  const img = new Image();
  img.onload = function() {
    // Set image preview
    imagePreview.innerHTML = `<img src="${imageData.data}" alt="${imageData.name}">`;
    
    // Calculate image info
    const sizeKB = (imageData.size / 1024).toFixed(2);
    const dimensions = `${img.width} × ${img.height}`;
    
    // Create info elements
    imageInfo.innerHTML = `
      <div class="image-info-item">
        <span class="image-info-label">Name:</span>
        <span class="image-info-value">${imageData.name}</span>
      </div>
      <div class="image-info-item">
        <span class="image-info-label">Size:</span>
        <span class="image-info-value">${sizeKB} KB</span>
      </div>
      <div class="image-info-item">
        <span class="image-info-label">Dimensions:</span>
        <span class="image-info-value">${dimensions}</span>
      </div>
      <div class="image-info-item">
        <span class="image-info-label">Format:</span>
        <span class="image-info-value">${imageData.type.split('/')[1].toUpperCase()}</span>
      </div>
    `;
    
    // Store current image
    currentImage = {
      img: img,
      data: imageData.data,
      name: imageData.name,
      width: img.width,
      height: img.height
    };
    
    // Enable convert button
    convertBtn.disabled = false;
  };
  img.src = imageData.data;
}

// Clear preview
function clearPreview() {
  emptyPreview.style.display = 'block';
  imagePreview.innerHTML = '';
  imageInfo.innerHTML = '';
  currentImage = null;
  convertBtn.disabled = true;
  downloadBtn.disabled = true;
  generatedIcons = [];
  updateIconPreview();
}

// Clear all images
function clearAllImages() {
  uploadedImages = [];
  updateUploadedImages();
  clearPreview();
  showToast('All images cleared', 'info');
}

// Switch format
function switchFormat(format) {
  currentFormat = format;
  
  // Update active tab
  formatTabs.forEach(tab => {
    tab.classList.remove('active');
    if (tab.getAttribute('data-format') === format) {
      tab.classList.add('active');
    }
  });
  
  // Update convert button text
  const formatNames = {
    'ico': 'ICO',
    'png': 'PNG',
    'favicon': 'Favicon',
    'icns': 'ICNS'
  };
  
  convertBtn.innerHTML = `<i class="fas fa-magic"></i> Convert to ${formatNames[format]} <span class="btn-badge">Free</span>`;
  
  showToast(`${formatNames[format]} format selected`, 'info');
}

// Update selected sizes
function updateSelectedSizes() {
  selectedSizes = [];
  sizeOptions.forEach(option => {
    if (option.checked) {
      selectedSizes.push(parseInt(option.parentElement.getAttribute('data-size')));
    }
  });
  
  updateSelectedSizesCount();
  
  // If no sizes selected, select default ones
  if (selectedSizes.length === 0) {
    selectedSizes = [16, 32, 48];
    sizeOptions.forEach(option => {
      const size = parseInt(option.parentElement.getAttribute('data-size'));
      option.checked = selectedSizes.includes(size);
    });
  }
}

// Update selected sizes count
function updateSelectedSizesCount() {
  selectedSizesCount.textContent = `${selectedSizes.length} selected`;
  updateDownloadInfo();
}

// Apply size preset
function applySizePreset(preset) {
  const presets = {
    'favicon': [16, 32, 48],
    'windows': [16, 32, 48, 64, 128, 256],
    'apple': [16, 32, 64, 128, 256, 512],
    'android': [48, 72, 96, 144, 192]
  };
  
  selectedSizes = presets[preset] || [16, 32, 48];
  
  // Update checkboxes
  sizeOptions.forEach(option => {
    const size = parseInt(option.parentElement.getAttribute('data-size'));
    option.checked = selectedSizes.includes(size);
  });
  
  updateSelectedSizesCount();
  showToast(`${preset.charAt(0).toUpperCase() + preset.slice(1)} preset applied`, 'info');
}

// Convert to icons
async function convertToIcons() {
  if (!currentImage) {
    showToast('Please upload an image first', 'error');
    return;
  }
  
  if (selectedSizes.length === 0) {
    showToast('Please select at least one icon size', 'error');
    return;
  }
  
  // Show loading state
  convertBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Converting...';
  convertBtn.disabled = true;
  
  try {
    generatedIcons = [];
    
    // Process each selected size
    for (const size of selectedSizes) {
      const icon = await createIcon(size);
      if (icon) {
        generatedIcons.push(icon);
      }
    }
    
    // Update icon preview
    updateIconPreview();
    
    // Enable download button
    downloadBtn.disabled = false;
    
    showToast(`Successfully generated ${generatedIcons.length} icons`, 'success');
  } catch (error) {
    console.error('Conversion error:', error);
    showToast('Error converting image. Please try again.', 'error');
  } finally {
    // Reset button
    convertBtn.innerHTML = `<i class="fas fa-magic"></i> Convert to ${currentFormat.toUpperCase()} <span class="btn-badge">Free</span>`;
    convertBtn.disabled = false;
  }
}

// Create icon for specific size
async function createIcon(size) {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    canvas.width = size;
    canvas.height = size;
    
    // Fill background
    ctx.fillStyle = backgroundColor.value;
    ctx.fillRect(0, 0, size, size);
    
    const img = new Image();
    img.onload = function() {
      try {
        // Calculate dimensions based on crop mode
        let drawWidth, drawHeight, drawX, drawY;
        const cropModeValue = cropMode.value;
        const borderRadius = parseInt(borderRadiusSlider.value);
        
        if (cropModeValue === 'fit') {
          // Keep aspect ratio, fit within square
          const scale = Math.min(size / img.width, size / img.height);
          drawWidth = img.width * scale;
          drawHeight = img.height * scale;
          drawX = (size - drawWidth) / 2;
          drawY = (size - drawHeight) / 2;
        } else if (cropModeValue === 'fill') {
          // Fill square, cropping if necessary
          const scale = Math.max(size / img.width, size / img.height);
          drawWidth = img.width * scale;
          drawHeight = img.height * scale;
          drawX = (size - drawWidth) / 2;
          drawY = (size - drawHeight) / 2;
        } else {
          // Stretch to fill square
          drawWidth = size;
          drawHeight = size;
          drawX = 0;
          drawY = 0;
        }
        
        // Apply rounded corners if specified
        if (borderRadius > 0) {
          const radius = (size * borderRadius) / 100;
          ctx.beginPath();
          ctx.moveTo(radius, 0);
          ctx.lineTo(size - radius, 0);
          ctx.quadraticCurveTo(size, 0, size, radius);
          ctx.lineTo(size, size - radius);
          ctx.quadraticCurveTo(size, size, size - radius, size);
          ctx.lineTo(radius, size);
          ctx.quadraticCurveTo(0, size, 0, size - radius);
          ctx.lineTo(0, radius);
          ctx.quadraticCurveTo(0, 0, radius, 0);
          ctx.closePath();
          ctx.clip();
        }
        
        // Draw image
        ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);
        
        // Convert to PNG blob
        const quality = parseInt(qualitySlider.value) / 100;
        canvas.toBlob(blob => {
          resolve({
            size: size,
            canvas: canvas,
            dataUrl: canvas.toDataURL('image/png', quality),
            blob: blob
          });
        }, 'image/png', quality);
        
      } catch (err) {
        reject(err);
      }
    };
    
    img.onerror = reject;
    img.src = currentImage.data;
  });
}

// Update icon preview
function updateIconPreview() {
  if (generatedIcons.length === 0) {
    emptyIconPreview.style.display = 'block';
    iconPreviewGrid.innerHTML = '';
    return;
  }
  
  emptyIconPreview.style.display = 'none';
  iconPreviewGrid.innerHTML = '';
  
  generatedIcons.forEach((icon, index) => {
    const previewItem = document.createElement('div');
    previewItem.className = 'icon-preview-item';
    previewItem.innerHTML = `
      <div class="icon-preview-canvas">
        <img src="${icon.dataUrl}" alt="${icon.size}x${icon.size}">
      </div>
      <div class="icon-preview-label">${icon.size}x${icon.size}</div>
    `;
    iconPreviewGrid.appendChild(previewItem);
  });
}

// Update download info
function updateDownloadInfo() {
  if (generatedIcons.length === 0) {
    downloadInfo.textContent = '0 files';
    return;
  }
  
  const mode = document.querySelector('input[name="downloadMode"]:checked').value;
  let fileCount = 0;
  
  switch(mode) {
    case 'zip':
      fileCount = 1;
      break;
    case 'single':
      fileCount = 1;
      break;
    case 'separate':
      fileCount = generatedIcons.length;
      break;
  }
  
  downloadInfo.textContent = `${fileCount} file${fileCount !== 1 ? 's' : ''}`;
}

// Simple ICO File Generator (for single icon)
async function createSingleICO(icon) {
  // Simple ICO structure for a single PNG icon
  const pngData = await getBlobAsArrayBuffer(icon.blob);
  
  // ICO file structure:
  // 1. ICONDIR (6 bytes)
  // 2. ICONDIRENTRY (16 bytes)
  // 3. PNG data
  
  const icoSize = 6 + 16 + pngData.byteLength;
  const buffer = new ArrayBuffer(icoSize);
  const view = new DataView(buffer);
  const pngArray = new Uint8Array(pngData);
  
  let offset = 0;
  
  // ICONDIR
  view.setUint16(offset, 0, true); offset += 2; // Reserved
  view.setUint16(offset, 1, true); offset += 2; // Type (1 for ICO)
  view.setUint16(offset, 1, true); offset += 2; // Number of images
  
  // ICONDIRENTRY
  const width = icon.size === 256 ? 0 : icon.size;
  const height = icon.size === 256 ? 0 : icon.size;
  view.setUint8(offset, width); offset += 1; // Width
  view.setUint8(offset, height); offset += 1; // Height
  view.setUint8(offset, 0); offset += 1; // Color palette
  view.setUint8(offset, 0); offset += 1; // Reserved
  view.setUint16(offset, 1, true); offset += 2; // Color planes
  view.setUint16(offset, 32, true); offset += 2; // Bits per pixel (32 for PNG)
  view.setUint32(offset, pngData.byteLength, true); offset += 4; // Size of image data
  view.setUint32(offset, 22, true); offset += 4; // Offset (6 + 16 = 22)
  
  // PNG data
  const outArray = new Uint8Array(buffer, offset);
  outArray.set(pngArray);
  
  return buffer;
}

// Simple ICO for multiple icons (multi-size ICO)
async function createMultiICO(icons) {
  // Sort by size
  const sortedIcons = [...icons].sort((a, b) => a.size - b.size);
  
  // Calculate total size
  let totalSize = 6 + (16 * sortedIcons.length); // Header + directory entries
  const pngDataArray = [];
  
  for (const icon of sortedIcons) {
    const pngData = await getBlobAsArrayBuffer(icon.blob);
    pngDataArray.push(pngData);
    totalSize += pngData.byteLength;
  }
  
  const buffer = new ArrayBuffer(totalSize);
  const view = new DataView(buffer);
  let offset = 0;
  
  // ICONDIR
  view.setUint16(offset, 0, true); offset += 2; // Reserved
  view.setUint16(offset, 1, true); offset += 2; // Type (1 for ICO)
  view.setUint16(offset, sortedIcons.length, true); offset += 2; // Number of images
  
  // Directory entries
  const dirEntriesStart = offset;
  offset += 16 * sortedIcons.length;
  
  // Image data offset starts after directory entries
  let imageDataOffset = 6 + (16 * sortedIcons.length);
  
  for (let i = 0; i < sortedIcons.length; i++) {
    const icon = sortedIcons[i];
    const pngData = pngDataArray[i];
    const dirEntryOffset = dirEntriesStart + (i * 16);
    
    // ICONDIRENTRY
    const width = icon.size === 256 ? 0 : icon.size;
    const height = icon.size === 256 ? 0 : icon.size;
    view.setUint8(dirEntryOffset, width);
    view.setUint8(dirEntryOffset + 1, height);
    view.setUint8(dirEntryOffset + 2, 0); // Color palette
    view.setUint8(dirEntryOffset + 3, 0); // Reserved
    view.setUint16(dirEntryOffset + 4, 1, true); // Color planes
    view.setUint16(dirEntryOffset + 6, 32, true); // Bits per pixel
    view.setUint32(dirEntryOffset + 8, pngData.byteLength, true); // Size
    view.setUint32(dirEntryOffset + 12, imageDataOffset, true); // Offset
    
    // Copy PNG data
    const pngArray = new Uint8Array(pngData);
    const outArray = new Uint8Array(buffer, offset, pngData.byteLength);
    outArray.set(pngArray);
    
    offset += pngData.byteLength;
    imageDataOffset += pngData.byteLength;
  }
  
  return buffer;
}

// Helper function to get blob as ArrayBuffer
async function getBlobAsArrayBuffer(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsArrayBuffer(blob);
  });
}

// Download icons
async function downloadIcons() {
  if (generatedIcons.length === 0) {
    showToast('No icons to download. Please convert first.', 'error');
    return;
  }
  
  const mode = document.querySelector('input[name="downloadMode"]:checked').value;
  const baseName = currentImage.name.replace(/\.[^/.]+$/, ""); // Remove extension
  
  try {
    if (currentFormat === 'ico' || currentFormat === 'favicon') {
      // ICO format
      if (mode === 'single') {
        // Create single ICO file with all sizes
        const icoData = await createMultiICO(generatedIcons);
        const blob = new Blob([icoData], { type: 'image/x-icon' });
        saveAs(blob, `${baseName}.ico`);
        showToast('ICO file downloaded successfully', 'success');
      } else if (mode === 'zip') {
        // Create ZIP with ICO files for each size
        const zip = new JSZip();
        
        for (const icon of generatedIcons) {
          const icoData = await createSingleICO(icon);
          const arrayBuffer = new Uint8Array(icoData);
          const fileName = `${baseName}_${icon.size}x${icon.size}.ico`;
          zip.file(fileName, arrayBuffer);
        }
        
        const content = await zip.generateAsync({ type: 'blob' });
        saveAs(content, `${baseName}_icons.zip`);
        showToast('ICO files downloaded as ZIP archive', 'success');
      } else if (mode === 'separate') {
        // Download separate ICO files
        for (const icon of generatedIcons) {
          const icoData = await createSingleICO(icon);
          const blob = new Blob([icoData], { type: 'image/x-icon' });
          const fileName = `${baseName}_${icon.size}x${icon.size}.ico`;
          saveAs(blob, fileName);
        }
        showToast(`${generatedIcons.length} ICO files downloaded`, 'success');
      }
    } else if (currentFormat === 'png') {
      // PNG format
      if (mode === 'single') {
        // Download the first icon as PNG
        const blob = generatedIcons[0].blob;
        saveAs(blob, `${baseName}.png`);
        showToast('PNG icon downloaded', 'success');
      } else if (mode === 'zip') {
        // Create ZIP with PNG files
        const zip = new JSZip();
        
        for (const icon of generatedIcons) {
          const arrayBuffer = await getBlobAsArrayBuffer(icon.blob);
          const fileName = `${baseName}_${icon.size}x${icon.size}.png`;
          zip.file(fileName, arrayBuffer);
        }
        
        const content = await zip.generateAsync({ type: 'blob' });
        saveAs(content, `${baseName}_icons.zip`);
        showToast('PNG files downloaded as ZIP archive', 'success');
      } else if (mode === 'separate') {
        // Download separate PNG files
        for (const icon of generatedIcons) {
          const fileName = `${baseName}_${icon.size}x${icon.size}.png`;
          saveAs(icon.blob, fileName);
        }
        showToast(`${generatedIcons.length} PNG files downloaded`, 'success');
      }
    } else if (currentFormat === 'icns') {
      // For ICNS format, we'll create a ZIP of PNGs
      const zip = new JSZip();
      
      for (const icon of generatedIcons) {
        const arrayBuffer = await getBlobAsArrayBuffer(icon.blob);
        const fileName = `${baseName}_${icon.size}x${icon.size}.png`;
        zip.file(fileName, arrayBuffer);
      }
      
      const content = await zip.generateAsync({ type: 'blob' });
      saveAs(content, `${baseName}_icons.zip`);
      showToast('ICNS format coming soon! Downloading as PNG ZIP instead.', 'info');
    }
  } catch (error) {
    console.error('Download error:', error);
    showToast('Error downloading icons. Please try again.', 'error');
  }
}

// Copy icon to clipboard
async function copyIconToClipboard() {
  if (generatedIcons.length === 0) {
    showToast('No icons to copy. Please convert first.', 'error');
    return;
  }
  
  try {
    // Copy the first icon to clipboard
    const firstIcon = generatedIcons[0];
    
    // For ICO format, we need to create ICO data
    if (currentFormat === 'ico' || currentFormat === 'favicon') {
      const icoData = await createSingleICO(firstIcon);
      const blob = new Blob([icoData], { type: 'image/x-icon' });
      await copyBlobToClipboard(blob);
    } else {
      // For PNG format, use PNG blob
      await copyBlobToClipboard(firstIcon.blob);
    }
    
    showToast('Icon copied to clipboard!', 'success');
  } catch (err) {
    console.error('Copy failed:', err);
    showToast('Failed to copy to clipboard', 'error');
  }
}

// Copy blob to clipboard
async function copyBlobToClipboard(blob) {
  try {
    if (navigator.clipboard && navigator.clipboard.write) {
      const item = new ClipboardItem({ [blob.type]: blob });
      await navigator.clipboard.write([item]);
    } else {
      throw new Error('Clipboard API not supported');
    }
  } catch (err) {
    // Fallback method
    const reader = new FileReader();
    reader.onload = async () => {
      const img = new Image();
      img.src = reader.result;
      
      await new Promise((resolve) => {
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0);
          
          canvas.toBlob(async (blob) => {
            const item = new ClipboardItem({ 'image/png': blob });
            await navigator.clipboard.write([item]);
            resolve();
          });
        };
      });
    };
    reader.readAsDataURL(blob);
  }
}

// Toggle theme
function toggleTheme() {
  document.body.classList.toggle('light-mode');
  const isLightMode = document.body.classList.contains('light-mode');
  localStorage.setItem('theme', isLightMode ? 'light' : 'dark');
  showToast(`Switched to ${isLightMode ? 'light' : 'dark'} mode`, 'info');
}

// Show toast notification
function showToast(message, type = 'success') {
  toast.textContent = message;
  toast.className = 'toast';
  
  // Set icon based on type
  let icon = 'fa-check-circle';
  if (type === 'error') icon = 'fa-exclamation-circle';
  if (type === 'info') icon = 'fa-info-circle';
  
  toast.innerHTML = `<i class="fas ${icon}"></i> ${message}`;
  
  // Set color based on type
  toast.classList.remove('error', 'info');
  if (type === 'error') {
    toast.classList.add('error');
  } else if (type === 'info') {
    toast.classList.add('info');
  }
  
  toast.classList.add('show');
  
  // Auto hide after 3 seconds
  setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}


// Initialize settings
qualityValue.textContent = `${qualitySlider.value}%`;
colorValue.textContent = backgroundColor.value.toUpperCase();
borderRadiusValue.textContent = `${borderRadiusSlider.value}%`;
updateDownloadInfo();