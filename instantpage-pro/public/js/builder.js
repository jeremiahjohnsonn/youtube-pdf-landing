/**
 * InstantPage Pro - Builder JavaScript
 */

// Initialize Socket.IO
const socket = io();

// State
let currentProjectId = null;
let currentTemplateId = null;

// Initialize builder
document.addEventListener('DOMContentLoaded', () => {
    // Get template from URL
    const urlParams = new URLSearchParams(window.location.search);
    currentTemplateId = urlParams.get('template');

    if (currentTemplateId) {
        generateProject();
    } else {
        showError('No template selected');
    }

    // Set up form event listeners
    setupFormListeners();
});

/**
 * Generate project from template
 */
async function generateProject() {
    showGenerationOverlay('Generating your landing page...');
    updateProgress(10);

    try {
        const response = await fetch('/api/builder/generate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                templateId: currentTemplateId,
                customizations: getCustomizations()
            })
        });

        const data = await response.json();

        if (data.success && data.projectId) {
            currentProjectId = data.projectId;
            updateProgress(50);

            // Join project room for live updates
            socket.emit('join-project', data.projectId);

            updateProgress(75);

            // Load preview
            await loadPreview(data.projectId);

            updateProgress(100);

            setTimeout(() => {
                hideGenerationOverlay();
            }, 500);
        } else {
            throw new Error(data.message || 'Failed to generate project');
        }
    } catch (error) {
        console.error('Generation error:', error);
        hideGenerationOverlay();
        showError(error.message);
    }
}

/**
 * Load preview in iframe
 */
async function loadPreview(projectId) {
    const iframe = document.getElementById('preview');

    // For demo: Load the original template preview
    // In production, this would load the generated project files
    iframe.src = `http://localhost:3000`;

    return new Promise((resolve) => {
        iframe.onload = () => {
            resolve();
        };
    });
}

/**
 * Get current customizations from form
 */
function getCustomizations() {
    return {
        headline: document.getElementById('headline')?.value || '',
        subheadline: document.getElementById('subheadline')?.value || '',
        brandName: document.getElementById('brandName')?.value || '',
        youtubeUrl: document.getElementById('youtubeUrl')?.value || '',
        colors: {
            primary: document.getElementById('primaryColor')?.value || '#6366f1',
            secondary: document.getElementById('secondaryColor')?.value || '#10b981'
        }
    };
}

/**
 * Apply customizations to project
 */
async function applyCustomizations() {
    if (!currentProjectId) {
        alert('Please wait for project to be generated');
        return;
    }

    showGenerationOverlay('Applying customizations...');

    try {
        const response = await fetch(`/api/builder/customize/${currentProjectId}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                customizations: getCustomizations()
            })
        });

        const data = await response.json();

        if (data.success) {
            // Reload preview
            const iframe = document.getElementById('preview');
            iframe.src = iframe.src; // Reload iframe

            setTimeout(() => {
                hideGenerationOverlay();
                showNotification('Customizations applied successfully!');
            }, 1000);
        } else {
            throw new Error(data.message || 'Failed to apply customizations');
        }
    } catch (error) {
        console.error('Customization error:', error);
        hideGenerationOverlay();
        showError(error.message);
    }
}

/**
 * Export project as ZIP
 */
async function exportProject() {
    if (!currentProjectId) {
        alert('Please wait for project to be generated');
        return;
    }

    try {
        // Download project as ZIP
        window.location.href = `/api/projects/${currentProjectId}/export`;

        showNotification('Project exported successfully!');
    } catch (error) {
        console.error('Export error:', error);
        showError('Failed to export project');
    }
}

/**
 * Deploy project
 */
async function deployProject() {
    if (!currentProjectId) {
        alert('Please wait for project to be generated');
        return;
    }

    // Show deployment options modal
    const platform = prompt('Deploy to:\n1. Vercel\n2. Netlify\n3. Manual (get instructions)\n\nEnter 1, 2, or 3:');

    if (platform === '1') {
        alert('Vercel deployment coming soon! For now, export your code and deploy manually.');
    } else if (platform === '2') {
        alert('Netlify deployment coming soon! For now, export your code and deploy manually.');
    } else if (platform === '3') {
        showDeploymentInstructions();
    }
}

/**
 * Show deployment instructions
 */
async function showDeploymentInstructions() {
    try {
        const response = await fetch(`/api/deploy/instructions/${currentProjectId}`);
        const data = await response.json();

        if (data.success) {
            const instructions = data.instructions;
            let message = 'DEPLOYMENT INSTRUCTIONS\n\n';

            Object.keys(instructions).forEach(platform => {
                const inst = instructions[platform];
                message += `${inst.title}\n`;
                message += inst.steps.map((step, i) => `${i + 1}. ${step}`).join('\n');
                message += '\n\n';
            });

            alert(message);
        }
    } catch (error) {
        console.error('Error getting instructions:', error);
    }
}

/**
 * Set device preview mode
 */
function setDevice(device) {
    const previewFrame = document.getElementById('previewFrame');
    const buttons = document.querySelectorAll('.device-btn');

    buttons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.device === device) {
            btn.classList.add('active');
        }
    });

    previewFrame.dataset.device = device;
}

/**
 * Setup form event listeners
 */
function setupFormListeners() {
    // Update color inputs
    const primaryColor = document.getElementById('primaryColor');
    const secondaryColor = document.getElementById('secondaryColor');

    if (primaryColor) {
        primaryColor.addEventListener('input', (e) => {
            e.target.nextElementSibling.value = e.target.value;
        });
    }

    if (secondaryColor) {
        secondaryColor.addEventListener('input', (e) => {
            e.target.nextElementSibling.value = e.target.value;
        });
    }
}

/**
 * Show generation overlay
 */
function showGenerationOverlay(message) {
    const overlay = document.getElementById('generationOverlay');
    const statusEl = document.getElementById('generationStatus');

    if (statusEl) {
        statusEl.textContent = message;
    }

    overlay.style.display = 'flex';
}

/**
 * Hide generation overlay
 */
function hideGenerationOverlay() {
    const overlay = document.getElementById('generationOverlay');
    overlay.style.display = 'none';
}

/**
 * Update progress bar
 */
function updateProgress(percent) {
    const progressFill = document.getElementById('progressFill');
    if (progressFill) {
        progressFill.style.width = `${percent}%`;
    }
}

/**
 * Show notification
 */
function showNotification(message) {
    // Simple alert for now - enhance with toast notifications later
    alert(message);
}

/**
 * Show error
 */
function showError(message) {
    alert(`Error: ${message}`);
}

/**
 * Socket.IO event handlers
 */
socket.on('connect', () => {
    console.log('✅ Connected to builder');
});

socket.on('customization-updated', (data) => {
    console.log('✅ Customization updated:', data);
    showNotification('Preview updated!');
});

socket.on('generation-complete', (data) => {
    console.log('✅ Generation complete:', data);
});

// Export functions for HTML
window.applyCustomizations = applyCustomizations;
window.exportProject = exportProject;
window.deployProject = deployProject;
window.setDevice = setDevice;

console.log('🎨 Builder initialized');
