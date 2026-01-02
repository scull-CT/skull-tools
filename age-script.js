// Initialize variables
let birthDate = null;
let compareDate = null;
let countdownInterval = null;
let currentFactIndex = 0;
let savedCalculations = JSON.parse(localStorage.getItem('savedCalculations') || '[]');

// DOM Elements
const birthDateInput = document.getElementById('birthDate');
const compareDateInput = document.getElementById('compareDate');
const compareToggle = document.getElementById('compareToggle');
const setTodayBtn = document.getElementById('setTodayBtn');
const todayBtn = document.getElementById('todayBtn');
const toggleTimeBtn = document.getElementById('toggleTimeBtn');
const timeInputs = document.getElementById('timeInputs');
const calculateBtn = document.getElementById('calculateBtn');
const themeToggle = document.getElementById('themeToggle');
const toast = document.getElementById('toast');
const prevFactBtn = document.getElementById('prevFact');
const nextFactBtn = document.getElementById('nextFact');
const shareBtn = document.getElementById('shareBtn');
const saveBtn = document.getElementById('saveBtn');
const copyBtn = document.getElementById('copyBtn');
const printBtn = document.getElementById('printBtn');

// Result Elements
const ageYears = document.getElementById('ageYears');
const ageMonths = document.getElementById('ageMonths');
const ageDays = document.getElementById('ageDays');
const ageWeeks = document.getElementById('ageWeeks');
const totalDays = document.getElementById('totalDays');
const totalHours = document.getElementById('totalHours');
const totalMinutes = document.getElementById('totalMinutes');
const totalSeconds = document.getElementById('totalSeconds');
const livedYears = document.getElementById('livedYears');

// Countdown Elements
const cdDays = document.getElementById('cdDays');
const cdHours = document.getElementById('cdHours');
const cdMinutes = document.getElementById('cdMinutes');
const cdSeconds = document.getElementById('cdSeconds');
const nextBirthdayDate = document.getElementById('nextBirthdayDate');
const nextAge = document.getElementById('nextAge');

// Milestone Elements
const firstBirthday = document.getElementById('firstBirthday');
const eighteenthBirthday = document.getElementById('eighteenthBirthday');
const twentyFirstBirthday = document.getElementById('twentyFirstBirthday');

// Timeline Elements
const timelineProgress = document.getElementById('timelineProgress');
const currentAgePosition = document.getElementById('currentAgePosition');
const lifePercentage = document.getElementById('lifePercentage');
const yearsLeft = document.getElementById('yearsLeft');
const daysLived = document.getElementById('daysLived');

// Initialize
document.addEventListener('DOMContentLoaded', function() {
  // Load theme
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'light') {
    document.body.classList.add('light-mode');
  }
  
  // Set default dates
  setDefaultDates();
  
  // Set up event listeners
  setupEventListeners();
  
  // Initialize facts carousel
  startFactsCarousel();
  
  // Update lived leap years
  updateLeapYears();
});

// Setup Event Listeners
function setupEventListeners() {
  // Date inputs
  birthDateInput.addEventListener('change', updateDatePresets);
  
  // Toggle compare date
  compareToggle.addEventListener('change', function() {
    compareDateInput.disabled = this.checked;
    if (this.checked) {
      setCompareDateToToday();
    }
  });
  
  // Set today buttons
  setTodayBtn.addEventListener('click', setBirthDateToToday);
  todayBtn.addEventListener('click', setBirthDateToToday);
  
  // Time toggle
  toggleTimeBtn.addEventListener('click', toggleTimeInputs);
  
  // Calculate button
  calculateBtn.addEventListener('click', calculateAge);
  
  // Preset buttons
  document.querySelectorAll('.preset-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      const preset = this.getAttribute('data-preset');
      handleDatePreset(preset);
    });
  });
  
  // Facts carousel
  prevFactBtn.addEventListener('click', showPreviousFact);
  nextFactBtn.addEventListener('click', showNextFact);
  
  // Action buttons
  shareBtn.addEventListener('click', shareResults);
  saveBtn.addEventListener('click', saveCalculation);
  copyBtn.addEventListener('click', copyResults);
  printBtn.addEventListener('click', printResults);
  
  // Theme toggle
  themeToggle.addEventListener('click', toggleTheme);
}

// Set default dates
function setDefaultDates() {
  const today = new Date();
  const formattedToday = today.toISOString().split('T')[0];
  
  // Set birth date to 25 years ago by default
  const defaultBirthDate = new Date();
  defaultBirthDate.setFullYear(today.getFullYear() - 25);
  const formattedBirthDate = defaultBirthDate.toISOString().split('T')[0];
  
  birthDateInput.value = formattedBirthDate;
  compareDateInput.value = formattedToday;
  
  birthDate = defaultBirthDate;
  compareDate = today;
}

// Set birth date to today
function setBirthDateToToday() {
  const today = new Date();
  const formattedToday = today.toISOString().split('T')[0];
  birthDateInput.value = formattedToday;
  birthDate = today;
  showToast('Birth date set to today', 'info');
}

// Set compare date to today
function setCompareDateToToday() {
  const today = new Date();
  const formattedToday = today.toISOString().split('T')[0];
  compareDateInput.value = formattedToday;
  compareDate = today;
}

// Toggle time inputs
function toggleTimeInputs() {
  const timeInputs = document.getElementById('timeInputs');
  const icon = toggleTimeBtn.querySelector('i');
  
  if (timeInputs.style.display === 'none' || timeInputs.style.display === '') {
    timeInputs.style.display = 'block';
    icon.className = 'fas fa-minus';
    toggleTimeBtn.innerHTML = '<i class="fas fa-minus"></i> Hide Time';
  } else {
    timeInputs.style.display = 'none';
    icon.className = 'fas fa-plus';
    toggleTimeBtn.innerHTML = '<i class="fas fa-plus"></i> Add Time';
  }
}

// Handle date presets
function handleDatePreset(preset) {
  const today = new Date();
  let targetDate = new Date();
  
  switch(preset) {
    case 'yesterday':
      targetDate.setDate(today.getDate() - 1);
      break;
    case 'today':
      targetDate = today;
      break;
    case 'tomorrow':
      targetDate.setDate(today.getDate() + 1);
      break;
    case 'newyear':
      targetDate = new Date(today.getFullYear() + 1, 0, 1);
      break;
    case 'midyear':
      targetDate = new Date(today.getFullYear(), 6, 1);
      break;
    case 'yearend':
      targetDate = new Date(today.getFullYear(), 11, 31);
      break;
  }
  
  if (compareToggle.checked) {
    compareDateInput.value = targetDate.toISOString().split('T')[0];
    compareDate = targetDate;
    showToast(`Compare date set to ${preset}`, 'info');
  } else {
    birthDateInput.value = targetDate.toISOString().split('T')[0];
    birthDate = targetDate;
    showToast(`Birth date set to ${preset}`, 'info');
  }
}

// Update date presets
function updateDatePresets() {
  // Update today button if birth date is today
  const today = new Date().toISOString().split('T')[0];
  if (birthDateInput.value === today) {
    todayBtn.innerHTML = '<i class="fas fa-check"></i> Today (Selected)';
    todayBtn.style.background = 'rgba(16, 185, 129, 0.2)';
    todayBtn.style.color = 'var(--success)';
    todayBtn.style.borderColor = 'var(--success)';
  } else {
    todayBtn.innerHTML = '<i class="fas fa-calendar-day"></i> Today';
    todayBtn.style.background = '';
    todayBtn.style.color = '';
    todayBtn.style.borderColor = '';
  }
}

// Calculate age
function calculateAge() {
  // Get birth date
  const birthDateValue = birthDateInput.value;
  if (!birthDateValue) {
    showToast('Please enter your birth date', 'error');
    return;
  }
  
  birthDate = new Date(birthDateValue);
  
  // Get compare date
  let compareDateValue;
  if (compareToggle.checked) {
    compareDate = new Date();
    compareDateValue = compareDate.toISOString().split('T')[0];
    compareDateInput.value = compareDateValue;
  } else {
    compareDateValue = compareDateInput.value;
    if (!compareDateValue) {
      showToast('Please enter a compare date', 'error');
      return;
    }
    compareDate = new Date(compareDateValue);
  }
  
  // Validate dates
  if (compareDate < birthDate) {
    showToast('Compare date must be after birth date', 'error');
    return;
  }
  
  // Get times if available
  const birthTime = document.getElementById('birthTime').value;
  const compareTime = document.getElementById('compareTime').value;
  
  if (birthTime) {
    const [hours, minutes] = birthTime.split(':');
    birthDate.setHours(parseInt(hours), parseInt(minutes), 0, 0);
  }
  
  if (compareTime) {
    const [hours, minutes] = compareTime.split(':');
    compareDate.setHours(parseInt(hours), parseInt(minutes), 0, 0);
  }
  
  // Calculate age
  const age = calculateDetailedAge(birthDate, compareDate);
  
  // Update display
  updateAgeDisplay(age);
  
  // Update countdown
  updateBirthdayCountdown(birthDate, compareDate);
  
  // Update milestones
  updateMilestones(birthDate);
  
  // Update timeline
  updateTimeline(age.totalDays);
  
  // Update lived leap years
  updateLeapYears();
  
  showToast('Age calculated successfully!', 'success');
  
  // Start countdown timer
  startCountdownTimer(birthDate, compareDate);
}

// Calculate detailed age
function calculateDetailedAge(birthDate, compareDate) {
  let years = compareDate.getFullYear() - birthDate.getFullYear();
  let months = compareDate.getMonth() - birthDate.getMonth();
  let days = compareDate.getDate() - birthDate.getDate();
  
  // Adjust for negative days
  if (days < 0) {
    months--;
    // Get days in previous month
    const prevMonth = new Date(compareDate.getFullYear(), compareDate.getMonth(), 0);
    days += prevMonth.getDate();
  }
  
  // Adjust for negative months
  if (months < 0) {
    years--;
    months += 12;
  }
  
  // Calculate total time difference in milliseconds
  const diffMs = compareDate - birthDate;
  
  // Convert to various units
  const totalSeconds = Math.floor(diffMs / 1000);
  const totalMinutes = Math.floor(totalSeconds / 60);
  const totalHours = Math.floor(totalMinutes / 60);
  const totalDays = Math.floor(totalHours / 24);
  const totalWeeks = Math.floor(totalDays / 7);
  
  return {
    years,
    months,
    days,
    totalDays,
    totalWeeks,
    totalHours,
    totalMinutes,
    totalSeconds
  };
}

// Update age display
function updateAgeDisplay(age) {
  // Primary display
  ageYears.textContent = age.years;
  ageMonths.textContent = age.months;
  ageDays.textContent = age.days;
  ageWeeks.textContent = age.totalWeeks.toLocaleString();
  
  // Detailed breakdown
  totalDays.textContent = age.totalDays.toLocaleString();
  totalHours.textContent = age.totalHours.toLocaleString();
  totalMinutes.textContent = age.totalMinutes.toLocaleString();
  totalSeconds.textContent = age.totalSeconds.toLocaleString();
  
  // Format large numbers with commas
  const formatNumber = (num) => num.toLocaleString();
  
  totalDays.textContent = formatNumber(age.totalDays);
  totalHours.textContent = formatNumber(age.totalHours);
  totalMinutes.textContent = formatNumber(age.totalMinutes);
  totalSeconds.textContent = formatNumber(age.totalSeconds);
}

// Update birthday countdown
function updateBirthdayCountdown(birthDate, compareDate) {
  const nextBirthday = getNextBirthday(birthDate, compareDate);
  const nextAgeValue = nextBirthday.year - birthDate.getFullYear();
  
  // Update next birthday info
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  nextBirthdayDate.textContent = nextBirthday.date.toLocaleDateString('en-US', options);
  nextAge.textContent = nextAgeValue;
  
  // Calculate time until next birthday
  updateCountdownTimer(nextBirthday.date, compareDate);
}

// Get next birthday
function getNextBirthday(birthDate, compareDate) {
  const currentYear = compareDate.getFullYear();
  const birthMonth = birthDate.getMonth();
  const birthDay = birthDate.getDate();
  
  // This year's birthday
  const thisYearBirthday = new Date(currentYear, birthMonth, birthDay);
  
  // If birthday has passed this year, use next year
  if (compareDate > thisYearBirthday) {
    return {
      date: new Date(currentYear + 1, birthMonth, birthDay),
      year: currentYear + 1
    };
  } else {
    return {
      date: thisYearBirthday,
      year: currentYear
    };
  }
}

// Update countdown timer
function updateCountdownTimer(nextBirthday, currentDate) {
  const diffMs = nextBirthday - currentDate;
  
  if (diffMs <= 0) {
    // Birthday is today!
    cdDays.textContent = '0';
    cdHours.textContent = '0';
    cdMinutes.textContent = '0';
    cdSeconds.textContent = '0';
    return;
  }
  
  const seconds = Math.floor(diffMs / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  
  cdDays.textContent = days;
  cdHours.textContent = hours % 24;
  cdMinutes.textContent = minutes % 60;
  cdSeconds.textContent = seconds % 60;
}

// Start countdown timer
function startCountdownTimer(birthDate, startDate) {
  // Clear existing interval
  if (countdownInterval) {
    clearInterval(countdownInterval);
  }
  
  // Update immediately
  const nextBirthday = getNextBirthday(birthDate, startDate);
  updateCountdownTimer(nextBirthday.date, startDate);
  
  // Update every second
  countdownInterval = setInterval(() => {
    const now = new Date();
    updateCountdownTimer(nextBirthday.date, now);
  }, 1000);
}

// Update milestones
function updateMilestones(birthDate) {
  // First birthday
  const firstBday = new Date(birthDate.getFullYear() + 1, birthDate.getMonth(), birthDate.getDate());
  firstBirthday.textContent = firstBday.toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric' 
  });
  
  // 18th birthday
  const eighteenthBday = new Date(birthDate.getFullYear() + 18, birthDate.getMonth(), birthDate.getDate());
  eighteenthBirthday.textContent = eighteenthBday.toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric' 
  });
  
  // 21st birthday
  const twentyFirstBday = new Date(birthDate.getFullYear() + 21, birthDate.getMonth(), birthDate.getDate());
  twentyFirstBirthday.textContent = twentyFirstBday.toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric' 
  });
  
  // Update milestone statuses
  const now = new Date();
  updateMilestoneStatus('firstBirthday', firstBday, now);
  updateMilestoneStatus('eighteenthBirthday', eighteenthBday, now);
  updateMilestoneStatus('twentyFirstBirthday', twentyFirstBday, now);
}

// Update milestone status
function updateMilestoneStatus(milestoneId, milestoneDate, currentDate) {
  const element = document.getElementById(milestoneId).closest('.milestone');
  const statusElement = element.querySelector('.milestone-status');
  
  if (currentDate >= milestoneDate) {
    statusElement.className = 'milestone-status passed';
    statusElement.innerHTML = '<i class="fas fa-check"></i> Passed';
  } else if ((milestoneDate - currentDate) / (1000 * 60 * 60 * 24) <= 365) {
    statusElement.className = 'milestone-status upcoming';
    statusElement.innerHTML = '<i class="fas fa-clock"></i> Upcoming';
  } else {
    statusElement.className = 'milestone-status future';
    statusElement.innerHTML = '<i class="fas fa-calendar"></i> Future';
  }
}

// Update timeline
function updateTimeline(totalDaysLived) {
  // Assuming average lifespan of 79 years
  const averageLifespanDays = 79 * 365.25;
  const percentageLived = Math.min((totalDaysLived / averageLifespanDays) * 100, 100);
  
  // Update timeline progress
  timelineProgress.style.width = `${percentageLived}%`;
  currentAgePosition.style.left = `${percentageLived}%`;
  
  // Update stats
  lifePercentage.textContent = `${percentageLived.toFixed(1)}%`;
  yearsLeft.textContent = Math.max(0, Math.floor((averageLifespanDays - totalDaysLived) / 365.25));
  daysLived.textContent = totalDaysLived.toLocaleString();
}

// Update leap years
function updateLeapYears() {
  if (!birthDate) return;
  
  const birthYear = birthDate.getFullYear();
  const currentYear = new Date().getFullYear();
  let leapYears = 0;
  
  for (let year = birthYear; year <= currentYear; year++) {
    if ((year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0)) {
      leapYears++;
    }
  }
  
  livedYears.textContent = leapYears;
}

// Facts carousel
function startFactsCarousel() {
  setInterval(showNextFact, 8000);
}

function showNextFact() {
  const facts = document.querySelectorAll('.fact');
  const dots = document.querySelectorAll('.dot');
  
  facts[currentFactIndex].classList.remove('active');
  dots[currentFactIndex].classList.remove('active');
  
  currentFactIndex = (currentFactIndex + 1) % facts.length;
  
  facts[currentFactIndex].classList.add('active');
  dots[currentFactIndex].classList.add('active');
}

function showPreviousFact() {
  const facts = document.querySelectorAll('.fact');
  const dots = document.querySelectorAll('.dot');
  
  facts[currentFactIndex].classList.remove('active');
  dots[currentFactIndex].classList.remove('active');
  
  currentFactIndex = (currentFactIndex - 1 + facts.length) % facts.length;
  
  facts[currentFactIndex].classList.add('active');
  dots[currentFactIndex].classList.add('active');
}

// Share results
function shareResults() {
  if (!navigator.share) {
    showToast('Sharing not supported on this device', 'error');
    return;
  }
  
  const ageText = `I'm ${ageYears.textContent} years, ${ageMonths.textContent} months, and ${ageDays.textContent} days old! Calculated with AgeCalc.`;
  
  navigator.share({
    title: 'My Age Calculation',
    text: ageText,
    url: window.location.href
  })
  .then(() => showToast('Results shared successfully', 'success'))
  .catch((error) => {
    console.error('Share failed:', error);
    showToast('Failed to share results', 'error');
  });
}

// Save calculation
function saveCalculation() {
  const calculation = {
    birthDate: birthDateInput.value,
    compareDate: compareDateInput.value,
    age: {
      years: ageYears.textContent,
      months: ageMonths.textContent,
      days: ageDays.textContent
    },
    timestamp: new Date().toISOString()
  };
  
  savedCalculations.push(calculation);
  
  // Keep only last 10 calculations
  if (savedCalculations.length > 10) {
    savedCalculations.shift();
  }
  
  localStorage.setItem('savedCalculations', JSON.stringify(savedCalculations));
  showToast('Calculation saved to history', 'success');
}

// Copy results
function copyResults() {
  const resultsText = `Age Calculation Results:
    - Years: ${ageYears.textContent}
    - Months: ${ageMonths.textContent}
    - Days: ${ageDays.textContent}
    - Total Days: ${totalDays.textContent}
    - Next Birthday: ${nextBirthdayDate.textContent}
    
    Calculated on ${new Date().toLocaleDateString()}`;
  
  navigator.clipboard.writeText(resultsText)
    .then(() => showToast('Results copied to clipboard', 'success'))
    .catch((error) => {
      console.error('Copy failed:', error);
      showToast('Failed to copy results', 'error');
    });
}

// Print results
function printResults() {
  window.print();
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

// Initialize on load
setDefaultDates();
updateLeapYears();