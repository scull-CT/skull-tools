// DOM Elements
const passwordField = document.getElementById('generatedPassword');
const lengthSlider = document.getElementById('lengthSlider');
const lengthValue = document.getElementById('lengthValue');
const generateBtn = document.getElementById('generateBtn');
const copyBtn = document.getElementById('copyBtn');
const refreshBtn = document.getElementById('refreshBtn');
const saveBtn = document.getElementById('saveBtn');
const historyBtn = document.getElementById('historyBtn');
const historySection = document.getElementById('historySection');
const historyList = document.getElementById('historyList');
const clearHistory = document.getElementById('clearHistory');
const toast = document.getElementById('toast');
const strengthFill = document.getElementById('strengthFill');
const strengthLevel = document.getElementById('strengthLevel');

// Checkbox elements
const uppercaseCheck = document.getElementById('uppercase');
const lowercaseCheck = document.getElementById('lowercase');
const numbersCheck = document.getElementById('numbers');
const symbolsCheck = document.getElementById('symbols');
const excludeSimilarCheck = document.getElementById('excludeSimilar');
const excludeAmbiguousCheck = document.getElementById('excludeAmbiguous');
const noRepeatingCheck = document.getElementById('noRepeating');

// Character sets
const uppercaseChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const lowercaseChars = 'abcdefghijklmnopqrstuvwxyz';
const numberChars = '0123456789';
const symbolChars = '!@#$%^&*()_+-=[]{}|;:,.<>?';
const similarChars = 'il1Lo0O';
const ambiguousChars = '{}[]()/\\\'"`~,;:.<>';

// Initialize
let passwordHistory = JSON.parse(localStorage.getItem('passwordHistory')) || [];

// Update length value display
lengthSlider.addEventListener('input', function() {
    lengthValue.textContent = this.value;
});

// Generate password on button click
generateBtn.addEventListener('click', generatePassword);

// Refresh password
refreshBtn.addEventListener('click', generatePassword);

// Copy password to clipboard
copyBtn.addEventListener('click', copyPassword);

// Save password to history
saveBtn.addEventListener('click', savePassword);

// Toggle history section
historyBtn.addEventListener('click', function() {
    historySection.classList.toggle('show');
    if (historySection.classList.contains('show')) {
        renderHistory();
    }
});

// Clear history
clearHistory.addEventListener('click', function() {
    if (passwordHistory.length > 0 && confirm('Are you sure you want to clear all password history?')) {
        passwordHistory = [];
        localStorage.setItem('passwordHistory', JSON.stringify(passwordHistory));
        renderHistory();
        showToast('History cleared successfully!', 'success');
    }
});

// Preset buttons
document.querySelectorAll('.preset-btn').forEach(button => {
    button.addEventListener('click', function() {
        const preset = this.getAttribute('data-preset');
        
        switch(preset) {
            case 'basic':
                lengthSlider.value = 8;
                lengthValue.textContent = '8';
                uppercaseCheck.checked = true;
                lowercaseCheck.checked = true;
                numbersCheck.checked = true;
                symbolsCheck.checked = false;
                break;
                
            case 'strong':
                lengthSlider.value = 12;
                lengthValue.textContent = '12';
                uppercaseCheck.checked = true;
                lowercaseCheck.checked = true;
                numbersCheck.checked = true;
                symbolsCheck.checked = true;
                break;
                
            case 'very-strong':
                lengthSlider.value = 16;
                lengthValue.textContent = '16';
                uppercaseCheck.checked = true;
                lowercaseCheck.checked = true;
                numbersCheck.checked = true;
                symbolsCheck.checked = true;
                excludeSimilarCheck.checked = true;
                break;
                
            case 'memorable':
                lengthSlider.value = 14;
                lengthValue.textContent = '14';
                uppercaseCheck.checked = true;
                lowercaseCheck.checked = true;
                numbersCheck.checked = true;
                symbolsCheck.checked = false;
                excludeSimilarCheck.checked = true;
                noRepeatingCheck.checked = true;
                break;
        }
        
        generatePassword();
        showToast(`Applied ${preset.replace('-', ' ')} preset`, 'success');
    });
});

// Main password generation function
function generatePassword() {
    const length = parseInt(lengthSlider.value);
    
    // Validate at least one character type is selected
    if (!uppercaseCheck.checked && !lowercaseCheck.checked && !numbersCheck.checked && !symbolsCheck.checked) {
        showToast('Please select at least one character type', 'error');
        return;
    }
    
    // Build character pool
    let charPool = '';
    
    if (uppercaseCheck.checked) {
        charPool += uppercaseChars;
    }
    
    if (lowercaseCheck.checked) {
        charPool += lowercaseChars;
    }
    
    if (numbersCheck.checked) {
        charPool += numberChars;
    }
    
    if (symbolsCheck.checked) {
        charPool += symbolChars;
    }
    
    // Remove similar characters if selected
    if (excludeSimilarCheck.checked) {
        charPool = charPool.split('').filter(char => !similarChars.includes(char)).join('');
    }
    
    // Remove ambiguous characters if selected
    if (excludeAmbiguousCheck.checked) {
        charPool = charPool.split('').filter(char => !ambiguousChars.includes(char)).join('');
    }
    
    // Ensure character pool is not empty
    if (charPool.length === 0) {
        showToast('No valid characters available. Please adjust your settings.', 'error');
        return;
    }
    
    // Generate password
    let password = '';
    let lastChar = '';
    
    for (let i = 0; i < length; i++) {
        let randomChar;
        
        // Ensure no repeating characters if selected
        if (noRepeatingCheck.checked) {
            do {
                randomChar = charPool[Math.floor(Math.random() * charPool.length)];
            } while (randomChar === lastChar && charPool.length > 1);
        } else {
            randomChar = charPool[Math.floor(Math.random() * charPool.length)];
        }
        
        password += randomChar;
        lastChar = randomChar;
    }
    
    // Ensure password contains at least one of each selected character type
    password = enforceCharacterTypes(password, charPool);
    
    // Update UI
    passwordField.textContent = password;
    updatePasswordStrength(password);
}

// Ensure password contains at least one of each selected character type
function enforceCharacterTypes(password, charPool) {
    let newPassword = password.split('');
    const length = newPassword.length;
    
    // Check for uppercase
    if (uppercaseCheck.checked && !/[A-Z]/.test(password)) {
        const randomIndex = Math.floor(Math.random() * length);
        const uppercaseChar = uppercaseChars[Math.floor(Math.random() * uppercaseChars.length)];
        newPassword[randomIndex] = uppercaseChar;
    }
    
    // Check for lowercase
    if (lowercaseCheck.checked && !/[a-z]/.test(password)) {
        const randomIndex = Math.floor(Math.random() * length);
        const lowercaseChar = lowercaseChars[Math.floor(Math.random() * lowercaseChars.length)];
        newPassword[randomIndex] = lowercaseChar;
    }
    
    // Check for numbers
    if (numbersCheck.checked && !/[0-9]/.test(password)) {
        const randomIndex = Math.floor(Math.random() * length);
        const numberChar = numberChars[Math.floor(Math.random() * numberChars.length)];
        newPassword[randomIndex] = numberChar;
    }
    
    // Check for symbols
    if (symbolsCheck.checked && !/[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(password)) {
        const randomIndex = Math.floor(Math.random() * length);
        const symbolChar = symbolChars[Math.floor(Math.random() * symbolChars.length)];
        newPassword[randomIndex] = symbolChar;
    }
    
    return newPassword.join('');
}

// Update password strength indicator
function updatePasswordStrength(password) {
    let strength = 0;
    const length = password.length;
    
    // Length check
    if (length >= 8) strength += 1;
    if (length >= 12) strength += 1;
    if (length >= 16) strength += 1;
    
    // Character variety checks
    if (/[A-Z]/.test(password)) strength += 1;
    if (/[a-z]/.test(password)) strength += 1;
    if (/[0-9]/.test(password)) strength += 1;
    if (/[^A-Za-z0-9]/.test(password)) strength += 1;
    
    // Calculate percentage and level
    let percentage = (strength / 7) * 100;
    let level, color;
    
    if (percentage < 40) {
        level = 'Weak';
        color = '#ef4444'; // Red
    } else if (percentage < 70) {
        level = 'Fair';
        color = '#f59e0b'; // Orange
    } else if (percentage < 90) {
        level = 'Good';
        color = '#10b981'; // Green
    } else {
        level = 'Strong';
        color = '#6366f1'; // Indigo
    }
    
    // Update UI
    strengthFill.style.width = `${percentage}%`;
    strengthFill.style.background = color;
    strengthLevel.textContent = level;
    strengthLevel.style.color = color;
}

// Copy password to clipboard
function copyPassword() {
    const password = passwordField.textContent;
    
    if (password && password !== 'Click Generate to create password') {
        navigator.clipboard.writeText(password).then(() => {
            showToast('Password copied to clipboard!', 'success');
        }).catch(err => {
            console.error('Failed to copy: ', err);
            showToast('Failed to copy password', 'error');
        });
    } else {
        showToast('No password to copy', 'warning');
    }
}

// Save password to history
function savePassword() {
    const password = passwordField.textContent;
    
    if (password && password !== 'Click Generate to create password') {
        const passwordData = {
            password: password,
            timestamp: new Date().toLocaleString(),
            strength: strengthLevel.textContent
        };
        
        passwordHistory.unshift(passwordData);
        
        // Keep only last 50 passwords
        if (passwordHistory.length > 50) {
            passwordHistory = passwordHistory.slice(0, 50);
        }
        
        localStorage.setItem('passwordHistory', JSON.stringify(passwordHistory));
        
        if (historySection.classList.contains('show')) {
            renderHistory();
        }
        
        showToast('Password saved to history!', 'success');
    } else {
        showToast('No password to save', 'warning');
    }
}

// Render password history
function renderHistory() {
    if (passwordHistory.length === 0) {
        historyList.innerHTML = `
            <div class="empty-history">
                <i class="fas fa-key"></i>
                <p>No passwords generated yet</p>
            </div>
        `;
        return;
    }
    
    historyList.innerHTML = passwordHistory.map((item, index) => `
        <div class="history-item">
            <div class="history-password">${item.password}</div>
            <div class="history-time">${item.timestamp} • ${item.strength}</div>
        </div>
    `).join('');
}

// Show toast notification
function showToast(message, type = 'success') {
    toast.textContent = message;
    toast.className = 'toast';
    toast.classList.add(type, 'show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Initialize with a generated password
window.addEventListener('DOMContentLoaded', () => {
    generatePassword();
    renderHistory();
});