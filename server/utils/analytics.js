const fs = require('fs');
const path = require('path');

const ANALYTICS_FILE = path.join(__dirname, '../data/analytics.json');
const DATA_DIR = path.join(__dirname, '../data');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initialize analytics file if it doesn't exist
if (!fs.existsSync(ANALYTICS_FILE)) {
  fs.writeFileSync(ANALYTICS_FILE, JSON.stringify({
    totalDownloads: 0,
    totalSubscribers: 0,
    downloads: [],
    subscribers: []
  }, null, 2));
}

/**
 * Read analytics data
 * @returns {Object} Analytics data
 */
const readAnalytics = () => {
  try {
    const data = fs.readFileSync(ANALYTICS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading analytics:', error);
    return {
      totalDownloads: 0,
      totalSubscribers: 0,
      downloads: [],
      subscribers: []
    };
  }
};

/**
 * Write analytics data
 * @param {Object} data - Analytics data to write
 */
const writeAnalytics = (data) => {
  try {
    fs.writeFileSync(ANALYTICS_FILE, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error writing analytics:', error);
  }
};

/**
 * Track a PDF download
 * @param {string} email - Email address of downloader
 * @param {string} pdfName - Name of PDF downloaded
 */
const trackDownload = (email, pdfName = 'free-guide') => {
  const analytics = readAnalytics();

  analytics.totalDownloads++;
  analytics.downloads.push({
    email,
    pdfName,
    timestamp: new Date().toISOString(),
    userAgent: 'unknown'
  });

  // Keep only last 1000 downloads to prevent file from growing too large
  if (analytics.downloads.length > 1000) {
    analytics.downloads = analytics.downloads.slice(-1000);
  }

  writeAnalytics(analytics);
  console.log(`📊 Download tracked: ${email} - ${pdfName}`);
};

/**
 * Track a new subscriber
 * @param {string} email - Email address of subscriber
 */
const trackSubscriber = (email) => {
  const analytics = readAnalytics();

  analytics.totalSubscribers++;
  analytics.subscribers.push({
    email,
    timestamp: new Date().toISOString()
  });

  // Keep only last 1000 subscribers
  if (analytics.subscribers.length > 1000) {
    analytics.subscribers = analytics.subscribers.slice(-1000);
  }

  writeAnalytics(analytics);
  console.log(`📊 Subscriber tracked: ${email}`);
};

/**
 * Get analytics summary
 * @returns {Object} Analytics summary
 */
const getAnalytics = () => {
  const analytics = readAnalytics();

  return {
    totalDownloads: analytics.totalDownloads,
    totalSubscribers: analytics.totalSubscribers,
    recentDownloads: analytics.downloads.slice(-10).reverse(),
    recentSubscribers: analytics.subscribers.slice(-10).reverse()
  };
};

module.exports = {
  trackDownload,
  trackSubscriber,
  getAnalytics
};
