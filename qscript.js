// Initialize variables
let qrCode = null;
let logoImage = null;
let recentCodes = JSON.parse(localStorage.getItem('recentQRcodes') || '[]');
let currentFormat = 'png';

// DOM Elements
const textInput = document.getElementById('textInput');
const charCount = document.getElementById('charCount');
const clearBtn = document.getElementById('clearBtn');
const pasteBtn = document.getElementById('pasteBtn');
const exampleBtn = document.getElementById('exampleBtn');
const generateBtn = document.getElementById('generateBtn');
const resetBtn = document.getElementById('resetBtn');
const qrBox = document.getElementById('qrBox');
const qrPlaceholder = document.getElementById('qrPlaceholder');
const logoUpload = document.getElementById('logoUpload');
const removeLogoBtn = document.getElementById('removeLogoBtn');
const logoPreview = document.getElementById('logoPreview');
const logoOverlay = document.getElementById('logoOverlay');
const downloadBtn = document.getElementById('downloadBtn');
const copyLinkBtn = document.getElementById('copyLinkBtn');
const themeToggle = document.getElementById('themeToggle');
const toast = document.getElementById('toast');
const recentList = document.getElementById('recentList');

// QR Configuration Elements
const qrSize = document.getElementById('qrSize');
const sizeValue = document.getElementById('sizeValue');
const qrColor = document.getElementById('qrColor');
const colorValue = document.getElementById('colorValue');
const bgColor = document.getElementById('bgColor');
const bgValue = document.getElementById('bgValue');
const errorCorrection = document.getElementById('errorCorrection');
const downloadSize = document.getElementById('downloadSize');
const downloadMargin = document.getElementById('downloadMargin');
const downloadSizeText = document.getElementById('downloadSizeText');

// WiFi Elements
const wifiSsid = document.getElementById('wifiSsid');
const wifiPassword = document.getElementById('wifiPassword');
const wifiEncryption = document.getElementById('wifiEncryption');

// Contact Elements
const contactName = document.getElementById('contactName');
const contactPhone = document.getElementById('contactPhone');
const contactEmail = document.getElementById('contactEmail');

// Type Tabs and Sections
const typeTabs = document.querySelectorAll('.type-tab');
const inputSections = document.querySelectorAll('.input-section');
const formatButtons = document.querySelectorAll('.format-btn');

// Current active type
let currentType = 'text';

// Initialize
document.addEventListener('DOMContentLoaded', function() {
  // Load theme
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'light') {
    document.body.classList.add('light-mode');
  }
  
  // Update character count
  updateCharCount();
  
  // Load recent codes
  loadRecentCodes();
  
  // Set up event listeners
  setupEventListeners();
  
  // Show example on first load
  setTimeout(() => {
    if (textInput.value === '') {
      showExample();
    }
  }, 1000);
});

// Setup Event Listeners
function setupEventListeners() {
  // Text input events
  textInput.addEventListener('input', updateCharCount);
  textInput.addEventListener('input', checkGenerateButton);
  
  // WiFi input events
  wifiSsid.addEventListener('input', checkGenerateButton);
  wifiPassword.addEventListener('input', checkGenerateButton);
  
  // Contact input events
  contactName.addEventListener('input', checkGenerateButton);
  contactPhone.addEventListener('input', checkGenerateButton);
  contactEmail.addEventListener('input', checkGenerateButton);
  
  // Clear button
  clearBtn.addEventListener('click', clearInput);
  
  // Paste button
  pasteBtn.addEventListener('click', pasteFromClipboard);
  
  // Example button
  exampleBtn.addEventListener('click', showExample);
  
  // Generate button
  generateBtn.addEventListener('click', generateQR);
  
  // Reset button
  resetBtn.addEventListener('click', resetCustomization);
  
  // Logo upload
  logoUpload.addEventListener('change', handleLogoUpload);
  removeLogoBtn.addEventListener('click', removeLogo);
  
  // QR configuration events
  qrSize.addEventListener('input', updateSizeValue);
  qrColor.addEventListener('input', updateColorValue);
  bgColor.addEventListener('input', updateBgColorValue);
  
  // Download button
  downloadBtn.addEventListener('click', downloadQR);
  
  // Copy link button
  copyLinkBtn.addEventListener('click', copyQRToClipboard);
  
  // Theme toggle
  themeToggle.addEventListener('click', toggleTheme);
  
  // Type tabs
  typeTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const type = tab.getAttribute('data-type');
      switchContentType(type);
    });
  });
  
  // Format buttons
  formatButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      formatButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFormat = btn.getAttribute('data-format');
    });
  });
  
  // Download size and margin
  downloadSize.addEventListener('change', updateDownloadSize);
  downloadMargin.addEventListener('change', updateDownloadSize);
}

// Update character count
function updateCharCount() {
  const count = textInput.value.length;
  charCount.textContent = count;
  
  if (count > 1000) {
    charCount.style.color = 'var(--danger)';
  } else if (count > 500) {
    charCount.style.color = 'var(--accent)';
  } else {
    charCount.style.color = 'var(--gray)';
  }
}

// Check if generate button should be enabled
function checkGenerateButton() {
  let hasContent = false;
  
  switch(currentType) {
    case 'text':
      hasContent = textInput.value.trim().length > 0;
      break;
    case 'url':
      hasContent = textInput.value.trim().length > 0;
      break;
    case 'wifi':
      hasContent = wifiSsid.value.trim().length > 0;
      break;
    case 'contact':
      hasContent = contactName.value.trim().length > 0 || 
                   contactPhone.value.trim().length > 0 || 
                   contactEmail.value.trim().length > 0;
      break;
  }
  
  generateBtn.disabled = !hasContent;
  downloadBtn.disabled = true; // Disable download until QR is generated
  
  if (!hasContent) {
    generateBtn.style.opacity = '0.7';
    generateBtn.style.cursor = 'not-allowed';
  } else {
    generateBtn.style.opacity = '1';
    generateBtn.style.cursor = 'pointer';
  }
}

// Clear input based on current type
function clearInput() {
  switch(currentType) {
    case 'text':
    case 'url':
      textInput.value = '';
      break;
    case 'wifi':
      wifiSsid.value = '';
      wifiPassword.value = '';
      wifiEncryption.value = 'WPA';
      break;
    case 'contact':
      contactName.value = '';
      contactPhone.value = '';
      contactEmail.value = '';
      break;
  }
  
  updateCharCount();
  checkGenerateButton();
  showToast('Input cleared', 'info');
}

// Paste from clipboard
async function pasteFromClipboard() {
  try {
    const text = await navigator.clipboard.readText();
    
    switch(currentType) {
      case 'text':
      case 'url':
        textInput.value = text;
        break;
      case 'wifi':
        wifiSsid.value = text;
        break;
      case 'contact':
        // Try to parse as contact info (simple implementation)
        if (text.includes('@')) {
          contactEmail.value = text;
        } else if (/^\d+$/.test(text.replace(/\D/g, ''))) {
          contactPhone.value = text;
        } else {
          contactName.value = text;
        }
        break;
    }
    
    updateCharCount();
    checkGenerateButton();
    showToast('Pasted from clipboard', 'success');
  } catch (err) {
    showToast('Failed to paste. Please paste manually.', 'error');
  }
}

// Show example based on current type
function showExample() {
  switch(currentType) {
    case 'text':
      textInput.value = "Welcome to QR Code Generator! Scan this code to test our amazing tool.";
      break;
    case 'url':
      textInput.value = "https://www.example.com";
      break;
    case 'wifi':
      wifiSsid.value = "MyHomeWiFi";
      wifiPassword.value = "SecurePassword123";
      wifiEncryption.value = "WPA";
      break;
    case 'contact':
      contactName.value = "John Doe";
      contactPhone.value = "+1 (555) 123-4567";
      contactEmail.value = "john.doe@example.com";
      break;
  }
  
  updateCharCount();
  checkGenerateButton();
  showToast('Example loaded', 'info');
}

// Switch content type
function switchContentType(type) {
  currentType = type;
  
  // Update active tab
  typeTabs.forEach(tab => {
    tab.classList.remove('active');
    if (tab.getAttribute('data-type') === type) {
      tab.classList.add('active');
    }
  });
  
  // Show corresponding input section
  inputSections.forEach(section => {
    section.classList.remove('active');
    if (section.id === `${type}InputSection`) {
      section.classList.add('active');
    }
  });
  
  // Update generate button text based on type
  const typeNames = {
    'text': 'Text',
    'url': 'URL',
    'wifi': 'WiFi',
    'contact': 'Contact'
  };
  
  generateBtn.innerHTML = `<i class="fas fa-magic"></i> Generate ${typeNames[type]} QR Code <span class="btn-badge">Free</span>`;
  
  checkGenerateButton();
  showToast(`${typeNames[type]} mode activated`, 'info');
}

// Generate QR Code based on current type
function generateQR() {
  let qrText = '';
  let displayText = '';
  
  // Get data based on current type
  switch(currentType) {
    case 'text':
      qrText = textInput.value.trim();
      displayText = qrText.length > 30 ? qrText.substring(0, 30) + '...' : qrText;
      break;
      
    case 'url':
      let url = textInput.value.trim();
      // Add https:// if not present
      if (url && !url.startsWith('http://') && !url.startsWith('https://')) {
        url = 'https://' + url;
      }
      qrText = url;
      displayText = url.length > 30 ? url.substring(0, 30) + '...' : url;
      break;
      
    case 'wifi':
      const ssid = wifiSsid.value.trim();
      const password = wifiPassword.value.trim();
      const encryption = wifiEncryption.value;
      
      if (!ssid) {
        showToast('Please enter WiFi network name (SSID)', 'error');
        return;
      }
      
      if (encryption === 'nopass') {
        qrText = `WIFI:S:${ssid};T:nopass;;`;
      } else {
        qrText = `WIFI:S:${ssid};T:${encryption};P:${password};;`;
      }
      displayText = `WiFi: ${ssid}`;
      break;
      
    case 'contact':
      const name = contactName.value.trim();
      const phone = contactPhone.value.trim();
      const email = contactEmail.value.trim();
      
      if (!name && !phone && !email) {
        showToast('Please enter at least one contact detail', 'error');
        return;
      }
      
      // Create vCard format
      qrText = 'BEGIN:VCARD\nVERSION:3.0\n';
      if (name) qrText += `FN:${name}\n`;
      if (phone) qrText += `TEL:${phone}\n`;
      if (email) qrText += `EMAIL:${email}\n`;
      qrText += 'END:VCARD';
      
      displayText = name || phone || email;
      displayText = displayText.length > 30 ? displayText.substring(0, 30) + '...' : displayText;
      break;
  }
  
  if (!qrText) {
    showToast('Please enter some content first', 'error');
    return;
  }
  
  // Clear previous QR code
  if (qrCode) {
    qrCode.clear();
  }
  
  // Hide placeholder, show QR box
  qrPlaceholder.style.display = 'none';
  qrBox.style.display = 'block';
  
  // Clear QR box content
  qrBox.innerHTML = '';
  
  // Get configuration
  const size = parseInt(qrSize.value);
  const color = qrColor.value;
  const bgColorValue = bgColor.value;
  const correctionLevel = errorCorrection.value;
  
  // Create QR code
  qrCode = new QRCode(qrBox, {
    text: qrText,
    width: size,
    height: size,
    colorDark: color,
    colorLight: bgColorValue,
    correctLevel: QRCode.CorrectLevel[correctionLevel]
  });
  
  // Apply logo if exists
  if (logoImage) {
    setTimeout(() => applyLogoToQR(), 300);
  }
  
  // Enable download button
  downloadBtn.disabled = false;
  
  // Add to recent codes
  addToRecentCodes(displayText, qrText);
  
  // Show scan animation
  showScanAnimation();
  
  showToast('QR code generated successfully!', 'success');
}

// Apply logo to QR code
function applyLogoToQR() {
  const qrCanvas = qrBox.querySelector('canvas');
  if (!qrCanvas || !logoImage) return;
  
  const ctx = qrCanvas.getContext('2d');
  const logoSize = qrCanvas.width / 4;
  const logoX = (qrCanvas.width - logoSize) / 2;
  const logoY = (qrCanvas.height - logoSize) / 2;
  
  // Create logo image
  const logoImg = new Image();
  logoImg.onload = function() {
    // Draw white background for logo
    ctx.fillStyle = bgColor.value;
    ctx.fillRect(logoX - 5, logoY - 5, logoSize + 10, logoSize + 10);
    
    // Draw logo
    ctx.drawImage(logoImg, logoX, logoY, logoSize, logoSize);
    
    // Update logo overlay
    logoOverlay.innerHTML = '';
    const logoImgClone = new Image();
    logoImgClone.src = logoImage;
    logoOverlay.appendChild(logoImgClone);
    logoOverlay.style.display = 'block';
  };
  logoImg.src = logoImage;
}

// Handle logo upload
function handleLogoUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  
  if (!file.type.match('image.*')) {
    showToast('Please select an image file', 'error');
    return;
  }
  
  // Check file size (max 2MB)
  if (file.size > 2 * 1024 * 1024) {
    showToast('Image size should be less than 2MB', 'error');
    return;
  }
  
  const reader = new FileReader();
  reader.onload = function(e) {
    logoImage = e.target.result;
    
    // Update logo preview
    logoPreview.innerHTML = `<img src="${logoImage}" alt="Logo">`;
    logoPreview.style.display = 'block';
    
    // Enable remove button
    removeLogoBtn.disabled = false;
    
    // Apply logo to QR if exists
    if (qrBox.style.display === 'block') {
      applyLogoToQR();
    }
    
    showToast('Logo uploaded successfully', 'success');
  };
  reader.readAsDataURL(file);
}

// Remove logo
function removeLogo() {
  logoImage = null;
  logoPreview.innerHTML = '';
  logoPreview.style.display = 'none';
  logoOverlay.style.display = 'none';
  removeLogoBtn.disabled = true;
  
  // Regenerate QR without logo
  if (qrBox.style.display === 'block') {
    generateQR();
  }
  
  showToast('Logo removed', 'info');
}

// Update size value display
function updateSizeValue() {
  sizeValue.textContent = `${qrSize.value}px`;
  if (qrBox.style.display === 'block') {
    generateQR();
  }
}

// Update color value display
function updateColorValue() {
  colorValue.textContent = qrColor.value.toUpperCase();
  if (qrBox.style.display === 'block') {
    generateQR();
  }
}

// Update background color value display
function updateBgColorValue() {
  bgValue.textContent = bgColor.value.toUpperCase();
  if (qrBox.style.display === 'block') {
    generateQR();
  }
}

// Update download size display
function updateDownloadSize() {
  const size = downloadSize.value;
  downloadSizeText.textContent = `${size}x${size}px`;
}

// Reset customization
function resetCustomization() {
  qrSize.value = 250;
  qrColor.value = '#000000';
  bgColor.value = '#ffffff';
  errorCorrection.value = 'M';
  
  updateSizeValue();
  updateColorValue();
  updateBgColorValue();
  
  removeLogo();
  
  if (qrBox.style.display === 'block') {
    generateQR();
  }
  
  showToast('Customization reset to default', 'info');
}

// Download QR Code
function downloadQR() {
  if (!qrBox.querySelector('canvas')) {
    showToast('Please generate a QR code first', 'error');
    return;
  }
  
  const canvas = qrBox.querySelector('canvas');
  const size = parseInt(downloadSize.value);
  const margin = parseInt(downloadMargin.value);
  
  // Create a new canvas with desired size and margin
  const downloadCanvas = document.createElement('canvas');
  downloadCanvas.width = size;
  downloadCanvas.height = size;
  const ctx = downloadCanvas.getContext('2d');
  
  // Fill background
  ctx.fillStyle = bgColor.value;
  ctx.fillRect(0, 0, size, size);
  
  // Calculate scaling
  const qrSizeValue = canvas.width;
  const scale = (size - margin * 2) / qrSizeValue;
  
  // Draw QR code centered with margin
  ctx.save();
  ctx.translate(margin, margin);
  ctx.scale(scale, scale);
  ctx.drawImage(canvas, 0, 0);
  ctx.restore();
  
  // Convert to data URL based on format
  let dataUrl;
  let filename = `qrcode_${currentType}.${currentFormat}`;
  
  if (currentFormat === 'png') {
    dataUrl = downloadCanvas.toDataURL('image/png');
  } else if (currentFormat === 'jpg') {
    dataUrl = downloadCanvas.toDataURL('image/jpeg', 0.9);
    filename = `qrcode_${currentType}.jpg`;
  } else if (currentFormat === 'svg') {
    // For SVG, we'll create a simple SVG representation
    // Note: This is a simplified version
    const qrDataUrl = canvas.toDataURL('image/png');
    const svgContent = `
      <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
        <rect width="100%" height="100%" fill="${bgColor.value}"/>
        <image x="${margin}" y="${margin}" width="${size - margin * 2}" height="${size - margin * 2}" href="${qrDataUrl}"/>
      </svg>
    `;
    dataUrl = 'data:image/svg+xml;base64,' + btoa(svgContent);
    filename = `qrcode_${currentType}.svg`;
  } else if (currentFormat === 'pdf') {
    // For PDF, we'll use canvas to PNG and then suggest using browser print
    dataUrl = downloadCanvas.toDataURL('image/png');
    showToast('For PDF, please use Print option or download as PNG', 'info');
    filename = `qrcode_${currentType}.png`;
  }
  
  // Create download link
  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  showToast(`QR code downloaded as ${filename}`, 'success');
}

// Copy QR to clipboard
async function copyQRToClipboard() {
  if (!qrBox.querySelector('canvas')) {
    showToast('Please generate a QR code first', 'error');
    return;
  }
  
  try {
    const canvas = qrBox.querySelector('canvas');
    
    // Modern clipboard API with fallback
    if (navigator.clipboard && navigator.clipboard.write) {
      canvas.toBlob(async (blob) => {
        const item = new ClipboardItem({ 'image/png': blob });
        await navigator.clipboard.write([item]);
        showToast('QR code copied to clipboard!', 'success');
      });
    } else {
      // Fallback for older browsers
      canvas.toBlob((blob) => {
        const item = new DataTransfer();
        const file = new File([blob], 'qrcode.png', { type: 'image/png' });
        item.items.add(file);
        showToast('Clipboard API not supported in this browser', 'error');
      });
    }
  } catch (err) {
    console.error('Copy failed:', err);
    showToast('Failed to copy to clipboard', 'error');
  }
}

// Toggle theme
function toggleTheme() {
  document.body.classList.toggle('light-mode');
  const isLightMode = document.body.classList.contains('light-mode');
  localStorage.setItem('theme', isLightMode ? 'light' : 'dark');
  showToast(`Switched to ${isLightMode ? 'light' : 'dark'} mode`, 'info');
}

// Show scan animation
function showScanAnimation() {
  const scanAnimation = document.getElementById('scanAnimation');
  scanAnimation.style.display = 'flex';
  
  setTimeout(() => {
    scanAnimation.style.display = 'none';
  }, 2000);
}

// Add to recent codes
function addToRecentCodes(displayText, fullText) {
  const timestamp = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
  const date = new Date().toLocaleDateString();
  
  const recentCode = {
    displayText: displayText,
    fullText: fullText,
    type: currentType,
    timestamp: `${date} ${timestamp}`,
    date: new Date().getTime()
  };
  
  // Add to beginning of array
  recentCodes.unshift(recentCode);
  
  // Keep only last 5
  if (recentCodes.length > 5) {
    recentCodes.pop();
  }
  
  // Save to localStorage
  localStorage.setItem('recentQRcodes', JSON.stringify(recentCodes));
  
  // Update UI
  loadRecentCodes();
}

// Load recent codes
function loadRecentCodes() {
  if (recentCodes.length === 0) {
    recentList.innerHTML = `
      <div class="recent-empty">
        <i class="fas fa-history"></i>
        <p>No recent QR codes</p>
        <small>Generate your first QR code to see it here</small>
      </div>
    `;
    return;
  }
  
  recentList.innerHTML = '';
  
  recentCodes.forEach((code, index) => {
    const typeIcons = {
      'text': 'fa-font',
      'url': 'fa-link',
      'wifi': 'fa-wifi',
      'contact': 'fa-address-card'
    };
    
    const typeNames = {
      'text': 'Text',
      'url': 'URL',
      'wifi': 'WiFi',
      'contact': 'Contact'
    };
    
    const recentItem = document.createElement('div');
    recentItem.className = 'recent-item';
    recentItem.innerHTML = `
      <div class="recent-qr">
        <i class="fas ${typeIcons[code.type] || 'fa-qrcode'}"></i>
      </div>
      <div class="recent-content">
        <p>${code.displayText}</p>
        <span><i class="fas fa-${typeIcons[code.type] || 'fa-qrcode'}"></i> ${typeNames[code.type]} • ${code.timestamp}</span>
      </div>
      <div class="recent-actions">
        <button onclick="loadRecentCode(${index})" title="Load">
          <i class="fas fa-redo"></i>
        </button>
        <button onclick="deleteRecentCode(${index})" title="Delete">
          <i class="fas fa-trash"></i>
        </button>
      </div>
    `;
    recentList.appendChild(recentItem);
  });
}

// Load recent code
function loadRecentCode(index) {
  const code = recentCodes[index];
  
  // Switch to the type of the recent code
  switchContentType(code.type);
  
  // Set the values based on type
  if (code.type === 'text' || code.type === 'url') {
    textInput.value = code.fullText;
  }
  // Note: For WiFi and Contact, we can't easily restore from QR text
  // So we just show a message
  else if (code.type === 'wifi') {
    showToast('WiFi QR codes cannot be edited. Please create a new one.', 'info');
  } else if (code.type === 'contact') {
    showToast('Contact QR codes cannot be edited. Please create a new one.', 'info');
  }
  
  updateCharCount();
  checkGenerateButton();
  generateQR();
  showToast('Recent code loaded', 'success');
}

// Delete recent code
function deleteRecentCode(index) {
  recentCodes.splice(index, 1);
  localStorage.setItem('recentQRcodes', JSON.stringify(recentCodes));
  loadRecentCodes();
  showToast('Recent code deleted', 'info');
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

// Initialize with some settings
updateSizeValue();
updateColorValue();
updateBgColorValue();
updateDownloadSize();
checkGenerateButton();

// Add helper function to validate URL
function isValidUrl(string) {
  try {
    new URL(string);
    return true;
  } catch (_) {
    return false;
  }
}

// Add helper function to format phone number
function formatPhoneNumber(phone) {
  return phone.replace(/\D/g, '');
}