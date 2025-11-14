const fs = require('fs-extra');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

/**
 * Template Generator Service
 * Handles AI-powered landing page generation from templates
 */

class TemplateGenerator {
  constructor() {
    this.templatesDir = path.join(__dirname, '../templates');
    this.outputDir = path.join(__dirname, '../../generated');

    // Ensure directories exist
    fs.ensureDirSync(this.templatesDir);
    fs.ensureDirSync(this.outputDir);
  }

  /**
   * Get all available templates
   */
  async getTemplates() {
    const templates = [
      {
        id: 'youtube-pdf-landing',
        name: 'YouTube PDF Download',
        description: 'Landing page for distributing free PDF value pages to YouTube visitors',
        category: 'Lead Generation',
        features: ['Email Capture', 'PDF Download', 'Mailchimp Integration', 'Analytics'],
        thumbnail: '/assets/templates/youtube-pdf-thumb.png',
        tier: 'free',
        customizable: ['headline', 'subheadline', 'benefits', 'colors', 'pdf-file', 'integrations']
      },
      {
        id: 'webinar-registration',
        name: 'Webinar Registration',
        description: 'High-converting webinar signup page with countdown timer',
        category: 'Events',
        features: ['Countdown Timer', 'Email Capture', 'Calendar Integration', 'Reminder Emails'],
        thumbnail: '/assets/templates/webinar-thumb.png',
        tier: 'pro',
        customizable: ['event-details', 'countdown', 'speakers', 'colors', 'integrations']
      },
      {
        id: 'product-launch',
        name: 'Product Launch',
        description: 'Coming soon page with waitlist and product showcase',
        category: 'E-commerce',
        features: ['Waitlist', 'Product Gallery', 'Early Bird Pricing', 'Social Proof'],
        thumbnail: '/assets/templates/product-launch-thumb.png',
        tier: 'pro',
        customizable: ['product-info', 'pricing', 'gallery', 'colors', 'integrations']
      },
      {
        id: 'course-sales',
        name: 'Online Course Sales',
        description: 'Complete sales page for online courses with curriculum and testimonials',
        category: 'Education',
        features: ['Curriculum Display', 'Video Embed', 'Testimonials', 'Payment Integration'],
        thumbnail: '/assets/templates/course-sales-thumb.png',
        tier: 'premium',
        customizable: ['course-content', 'pricing', 'testimonials', 'videos', 'colors']
      }
    ];

    return templates;
  }

  /**
   * Generate a landing page from template
   */
  async generateFromTemplate(templateId, customizations, userId = 'guest') {
    const projectId = uuidv4();
    const projectPath = path.join(this.outputDir, projectId);

    try {
      // Create project directory
      await fs.ensureDir(projectPath);

      // Get template configuration
      const template = await this.getTemplateConfig(templateId);

      if (!template) {
        throw new Error(`Template ${templateId} not found`);
      }

      // Copy template files
      const templatePath = path.join(this.templatesDir, templateId);

      if (await fs.pathExists(templatePath)) {
        await fs.copy(templatePath, projectPath);
      } else {
        // Use built-in template generation
        await this.generateBuiltInTemplate(templateId, projectPath);
      }

      // Apply customizations
      await this.applyCustomizations(projectPath, customizations);

      // Generate project metadata
      const metadata = {
        id: projectId,
        templateId,
        userId,
        createdAt: new Date().toISOString(),
        customizations,
        status: 'draft',
        url: null
      };

      await fs.writeJSON(path.join(projectPath, 'project.json'), metadata, { spaces: 2 });

      return {
        success: true,
        projectId,
        path: projectPath,
        metadata
      };
    } catch (error) {
      console.error('Template generation error:', error);
      throw error;
    }
  }

  /**
   * Get template configuration
   */
  async getTemplateConfig(templateId) {
    const templates = await this.getTemplates();
    return templates.find(t => t.id === templateId);
  }

  /**
   * Generate built-in template (like youtube-pdf-landing)
   */
  async generateBuiltInTemplate(templateId, outputPath) {
    // Copy from the youtube-pdf-landing we created earlier
    if (templateId === 'youtube-pdf-landing') {
      const sourcePath = path.join(__dirname, '../../../youtube-pdf-landing');

      // Copy public files
      await fs.copy(
        path.join(sourcePath, 'public'),
        path.join(outputPath, 'public')
      );

      // Copy server files
      await fs.copy(
        path.join(sourcePath, 'server'),
        path.join(outputPath, 'server')
      );

      // Copy package.json
      await fs.copy(
        path.join(sourcePath, 'package.json'),
        path.join(outputPath, 'package.json')
      );

      // Copy .env.example
      await fs.copy(
        path.join(sourcePath, '.env.example'),
        path.join(outputPath, '.env.example')
      );
    }
  }

  /**
   * Apply customizations to generated project
   */
  async applyCustomizations(projectPath, customizations) {
    const indexPath = path.join(projectPath, 'public/index.html');

    if (!await fs.pathExists(indexPath)) {
      console.warn('index.html not found, skipping customizations');
      return;
    }

    let html = await fs.readFile(indexPath, 'utf-8');

    // Apply headline
    if (customizations.headline) {
      html = html.replace(
        /<h1 class="headline">[\s\S]*?<\/h1>/,
        `<h1 class="headline">${customizations.headline}</h1>`
      );
    }

    // Apply subheadline
    if (customizations.subheadline) {
      html = html.replace(
        /<p class="subheadline">[\s\S]*?<\/p>/,
        `<p class="subheadline">${customizations.subheadline}</p>`
      );
    }

    // Apply brand name
    if (customizations.brandName) {
      html = html.replace(/Your Brand/g, customizations.brandName);
    }

    // Apply YouTube URL
    if (customizations.youtubeUrl) {
      html = html.replace(
        /https:\/\/youtube\.com\/@yourchannel/g,
        customizations.youtubeUrl
      );
    }

    // Save modified HTML
    await fs.writeFile(indexPath, html, 'utf-8');

    // Apply CSS customizations (colors)
    if (customizations.colors) {
      await this.applyColorCustomizations(projectPath, customizations.colors);
    }
  }

  /**
   * Apply color customizations
   */
  async applyColorCustomizations(projectPath, colors) {
    const cssPath = path.join(projectPath, 'public/css/styles.css');

    if (!await fs.pathExists(cssPath)) {
      return;
    }

    let css = await fs.readFile(cssPath, 'utf-8');

    if (colors.primary) {
      css = css.replace(/--primary: #6366f1;/, `--primary: ${colors.primary};`);
    }

    if (colors.secondary) {
      css = css.replace(/--secondary: #10b981;/, `--secondary: ${colors.secondary};`);
    }

    await fs.writeFile(cssPath, css, 'utf-8');
  }

  /**
   * Get project by ID
   */
  async getProject(projectId) {
    const projectPath = path.join(this.outputDir, projectId);
    const metadataPath = path.join(projectPath, 'project.json');

    if (!await fs.pathExists(metadataPath)) {
      return null;
    }

    const metadata = await fs.readJSON(metadataPath);
    return {
      ...metadata,
      path: projectPath
    };
  }

  /**
   * Export project as ZIP
   */
  async exportProject(projectId) {
    const archiver = require('archiver');
    const projectPath = path.join(this.outputDir, projectId);

    if (!await fs.pathExists(projectPath)) {
      throw new Error('Project not found');
    }

    const outputPath = path.join(this.outputDir, `${projectId}.zip`);
    const output = fs.createWriteStream(outputPath);
    const archive = archiver('zip', { zlib: { level: 9 } });

    return new Promise((resolve, reject) => {
      output.on('close', () => {
        resolve(outputPath);
      });

      archive.on('error', (err) => {
        reject(err);
      });

      archive.pipe(output);
      archive.directory(projectPath, false);
      archive.finalize();
    });
  }
}

module.exports = new TemplateGenerator();
