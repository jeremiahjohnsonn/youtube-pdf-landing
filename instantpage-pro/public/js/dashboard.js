/**
 * InstantPage Pro - Dashboard JavaScript
 */

// Initialize Socket.IO
const socket = io();

// Load templates on page load
document.addEventListener('DOMContentLoaded', () => {
    loadTemplates();
});

/**
 * Scroll to templates section
 */
function scrollToTemplates() {
    document.getElementById('templates').scrollIntoView({ behavior: 'smooth' });
}

/**
 * Load templates from API
 */
async function loadTemplates() {
    const gridElement = document.getElementById('templateGrid');

    try {
        const response = await fetch('/api/templates');
        const data = await response.json();

        if (data.success && data.templates) {
            renderTemplates(data.templates, gridElement);
        } else {
            showError(gridElement, 'Failed to load templates');
        }
    } catch (error) {
        console.error('Error loading templates:', error);
        showError(gridElement, 'Network error. Please try again.');
    }
}

/**
 * Render templates in grid
 */
function renderTemplates(templates, container) {
    container.innerHTML = templates.map(template => `
        <div class="template-card" onclick="selectTemplate('${template.id}')">
            <div class="template-thumbnail">
                ${template.thumbnail
                    ? `<img src="${template.thumbnail}" alt="${template.name}" onerror="this.style.display='none'">`
                    : `<div style="display: flex; align-items: center; justify-content: center; height: 100%; color: var(--gray-400);">
                        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <rect x="3" y="3" width="18" height="18" rx="2" stroke-width="2"/>
                            <line x1="9" y1="9" x2="15" y2="9" stroke-width="2" stroke-linecap="round"/>
                            <line x1="9" y1="13" x2="15" y2="13" stroke-width="2" stroke-linecap="round"/>
                            <line x1="9" y1="17" x2="12" y2="17" stroke-width="2" stroke-linecap="round"/>
                        </svg>
                    </div>`
                }
                <span class="template-tier ${template.tier}">${template.tier}</span>
            </div>
            <div class="template-content">
                <div class="template-category">${template.category}</div>
                <h3 class="template-name">${template.name}</h3>
                <p class="template-description">${template.description}</p>
                <div class="template-features">
                    ${template.features.slice(0, 3).map(feature => `
                        <span class="feature-tag">${feature}</span>
                    `).join('')}
                </div>
            </div>
        </div>
    `).join('');
}

/**
 * Show error message
 */
function showError(container, message) {
    container.innerHTML = `
        <div class="template-loading">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" style="margin: 0 auto 1rem; color: var(--error);">
                <circle cx="12" cy="12" r="10" stroke-width="2"/>
                <line x1="12" y1="8" x2="12" y2="12" stroke-width="2" stroke-linecap="round"/>
                <line x1="12" y1="16" x2="12.01" y2="16" stroke-width="2" stroke-linecap="round"/>
            </svg>
            <p>${message}</p>
            <button class="btn btn-primary" onclick="loadTemplates()" style="margin-top: 1rem;">Retry</button>
        </div>
    `;
}

/**
 * Select a template and start builder
 */
async function selectTemplate(templateId) {
    // Check if template requires paid tier
    const response = await fetch(`/api/templates/${templateId}`);
    const data = await response.json();

    if (data.success && data.template) {
        const template = data.template;

        // For now, allow all templates (implement tier checking later)
        if (template.tier === 'pro' || template.tier === 'premium') {
            const proceed = confirm(`This is a ${template.tier.toUpperCase()} template. Continue with demo?`);
            if (!proceed) return;
        }

        // Start building process
        startBuilder(templateId);
    }
}

/**
 * Start the builder process
 */
function startBuilder(templateId) {
    // Show loading overlay
    showLoadingOverlay('Preparing your builder...');

    // For demo: open builder in new window
    setTimeout(() => {
        window.location.href = `/builder?template=${templateId}`;
    }, 1000);
}

/**
 * Show loading overlay
 */
function showLoadingOverlay(message) {
    const overlay = document.createElement('div');
    overlay.id = 'loadingOverlay';
    overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(15, 23, 42, 0.95);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        z-index: 9999;
        color: white;
    `;

    overlay.innerHTML = `
        <div class="spinner-large"></div>
        <p style="margin-top: 1rem; font-size: 1.125rem;">${message}</p>
    `;

    document.body.appendChild(overlay);
}

/**
 * Hide loading overlay
 */
function hideLoadingOverlay() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) {
        overlay.remove();
    }
}

/**
 * Socket.IO event handlers
 */
socket.on('connect', () => {
    console.log('✅ Connected to InstantPage Pro server');
});

socket.on('disconnect', () => {
    console.log('❌ Disconnected from server');
});

socket.on('generation-progress', (data) => {
    console.log('📊 Generation progress:', data);
    // Update progress UI here if needed
});

socket.on('generation-complete', (data) => {
    console.log('✅ Generation complete:', data);
    hideLoadingOverlay();
});

// Export functions for use in HTML
window.scrollToTemplates = scrollToTemplates;
window.selectTemplate = selectTemplate;

console.log('🚀 InstantPage Pro Dashboard initialized');
