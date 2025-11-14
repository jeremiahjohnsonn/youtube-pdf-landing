/**
 * YouTube PDF Landing Page - Main JavaScript
 * Handles form submission, validation, and user interactions
 */

// DOM Elements
const subscribeForm = document.getElementById('subscribeForm');
const submitBtn = document.getElementById('submitBtn');
const btnText = submitBtn.querySelector('.btn-text');
const btnLoader = submitBtn.querySelector('.btn-loader');
const successMessage = document.getElementById('successMessage');
const errorMessage = document.getElementById('errorMessage');
const errorText = document.getElementById('errorText');
const downloadLink = document.getElementById('downloadLink');

// Form fields
const emailInput = document.getElementById('email');
const firstNameInput = document.getElementById('firstName');
const lastNameInput = document.getElementById('lastName');

/**
 * Show loading state on submit button
 */
function showLoading() {
    submitBtn.disabled = true;
    btnText.style.display = 'none';
    btnLoader.style.display = 'flex';
}

/**
 * Hide loading state on submit button
 */
function hideLoading() {
    submitBtn.disabled = false;
    btnText.style.display = 'block';
    btnLoader.style.display = 'none';
}

/**
 * Show success message and hide form
 * @param {string} downloadUrl - URL for PDF download
 */
function showSuccess(downloadUrl) {
    subscribeForm.style.display = 'none';
    errorMessage.style.display = 'none';
    successMessage.style.display = 'block';
    downloadLink.href = downloadUrl;

    // Auto-trigger download after a short delay
    setTimeout(() => {
        window.location.href = downloadUrl;
    }, 1000);
}

/**
 * Show error message
 * @param {string} message - Error message to display
 */
function showError(message) {
    errorText.textContent = message;
    errorMessage.style.display = 'block';

    // Scroll to error message
    errorMessage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    // Auto-hide after 5 seconds
    setTimeout(() => {
        errorMessage.style.display = 'none';
    }, 5000);
}

/**
 * Validate email format
 * @param {string} email - Email address to validate
 * @returns {boolean}
 */
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Validate form inputs
 * @returns {Object} Validation result with isValid flag and errors array
 */
function validateForm() {
    const errors = [];
    const email = emailInput.value.trim();
    const firstName = firstNameInput.value.trim();
    const lastName = lastNameInput.value.trim();

    // Validate email
    if (!email) {
        errors.push('Email address is required');
    } else if (!isValidEmail(email)) {
        errors.push('Please enter a valid email address');
    }

    // Validate first name (if provided)
    if (firstName && firstName.length > 50) {
        errors.push('First name must be less than 50 characters');
    }

    // Validate last name (if provided)
    if (lastName && lastName.length > 50) {
        errors.push('Last name must be less than 50 characters');
    }

    return {
        isValid: errors.length === 0,
        errors
    };
}

/**
 * Handle form submission
 * @param {Event} e - Submit event
 */
async function handleSubmit(e) {
    e.preventDefault();

    // Validate form
    const validation = validateForm();
    if (!validation.isValid) {
        showError(validation.errors.join('. '));
        return;
    }

    // Get form data
    const formData = {
        email: emailInput.value.trim(),
        firstName: firstNameInput.value.trim(),
        lastName: lastNameInput.value.trim()
    };

    // Show loading state
    showLoading();
    errorMessage.style.display = 'none';

    try {
        // Submit to API
        const response = await fetch('/api/subscribe', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });

        const data = await response.json();

        if (response.ok && data.success) {
            // Show success message and download link
            showSuccess(data.downloadUrl);

            // Track conversion (optional - integrate with analytics)
            if (typeof gtag !== 'undefined') {
                gtag('event', 'conversion', {
                    'event_category': 'PDF Download',
                    'event_label': 'Free Guide'
                });
            }
        } else {
            // Show error message
            const errorMsg = data.errors
                ? data.errors.join('. ')
                : data.message || 'Something went wrong. Please try again.';
            showError(errorMsg);
        }
    } catch (error) {
        console.error('Submission error:', error);
        showError('Network error. Please check your connection and try again.');
    } finally {
        hideLoading();
    }
}

/**
 * Add real-time email validation feedback
 */
function addEmailValidation() {
    emailInput.addEventListener('blur', () => {
        const email = emailInput.value.trim();

        if (email && !isValidEmail(email)) {
            emailInput.style.borderColor = 'var(--error)';
        } else {
            emailInput.style.borderColor = '';
        }
    });

    emailInput.addEventListener('input', () => {
        emailInput.style.borderColor = '';
    });
}

/**
 * Add smooth scroll to form when clicking CTA
 */
function addSmoothScroll() {
    const ctaButtons = document.querySelectorAll('[href="#subscribe"]');

    ctaButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            subscribeForm.scrollIntoView({ behavior: 'smooth' });
            emailInput.focus();
        });
    });
}

/**
 * Initialize analytics tracking
 */
function initAnalytics() {
    // Track page view
    if (typeof gtag !== 'undefined') {
        gtag('event', 'page_view', {
            'page_title': 'PDF Landing Page',
            'page_location': window.location.href
        });
    }

    // Track form field interactions
    const formFields = [emailInput, firstNameInput, lastNameInput];

    formFields.forEach(field => {
        let hasInteracted = false;

        field.addEventListener('focus', () => {
            if (!hasInteracted && typeof gtag !== 'undefined') {
                gtag('event', 'form_interaction', {
                    'event_category': 'Engagement',
                    'event_label': field.name
                });
                hasInteracted = true;
            }
        });
    });
}

/**
 * Add keyboard shortcuts
 */
function addKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
        // ESC to clear error message
        if (e.key === 'Escape' && errorMessage.style.display === 'block') {
            errorMessage.style.display = 'none';
        }
    });
}

/**
 * Prefill form from URL parameters (optional)
 */
function prefillFromURL() {
    const urlParams = new URLSearchParams(window.location.search);
    const email = urlParams.get('email');

    if (email && isValidEmail(email)) {
        emailInput.value = email;
    }
}

/**
 * Initialize the application
 */
function init() {
    // Add event listeners
    subscribeForm.addEventListener('submit', handleSubmit);
    addEmailValidation();
    addSmoothScroll();
    addKeyboardShortcuts();

    // Initialize analytics
    initAnalytics();

    // Prefill form if email in URL
    prefillFromURL();

    // Focus email input on load (desktop only)
    if (window.innerWidth >= 768) {
        setTimeout(() => {
            emailInput.focus();
        }, 500);
    }

    console.log('✅ Landing page initialized');
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// Export functions for testing (optional)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        isValidEmail,
        validateForm
    };
}
