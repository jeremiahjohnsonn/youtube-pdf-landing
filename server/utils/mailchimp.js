const mailchimp = require('@mailchimp/mailchimp_marketing');

// Initialize Mailchimp client
const initMailchimp = () => {
  if (!process.env.MAILCHIMP_API_KEY || !process.env.MAILCHIMP_SERVER_PREFIX) {
    console.warn('⚠️  Mailchimp not configured. Set MAILCHIMP_API_KEY and MAILCHIMP_SERVER_PREFIX in .env');
    return null;
  }

  mailchimp.setConfig({
    apiKey: process.env.MAILCHIMP_API_KEY,
    server: process.env.MAILCHIMP_SERVER_PREFIX, // e.g., 'us1', 'us2', etc.
  });

  return mailchimp;
};

/**
 * Add a subscriber to Mailchimp list
 * @param {string} email - Subscriber email address
 * @param {string} firstName - Optional first name
 * @param {string} lastName - Optional last name
 * @returns {Promise<Object>} Mailchimp response
 */
const addSubscriber = async (email, firstName = '', lastName = '') => {
  const client = initMailchimp();

  if (!client) {
    throw new Error('Mailchimp is not configured');
  }

  const listId = process.env.MAILCHIMP_AUDIENCE_ID;

  if (!listId) {
    throw new Error('MAILCHIMP_AUDIENCE_ID not set in environment variables');
  }

  try {
    const response = await client.lists.addListMember(listId, {
      email_address: email,
      status: 'subscribed',
      merge_fields: {
        FNAME: firstName,
        LNAME: lastName
      },
      tags: ['PDF Download', 'YouTube Landing Page']
    });

    console.log(`✅ Added subscriber: ${email}`);
    return {
      success: true,
      data: response
    };
  } catch (error) {
    // Handle duplicate email gracefully
    if (error.status === 400 && error.response?.body?.title === 'Member Exists') {
      console.log(`📧 Email already subscribed: ${email}`);
      return {
        success: true,
        duplicate: true,
        message: 'Email already subscribed'
      };
    }

    console.error('❌ Mailchimp error:', error.response?.body || error.message);
    throw new Error(error.response?.body?.detail || 'Failed to add subscriber to Mailchimp');
  }
};

/**
 * Check if Mailchimp is properly configured
 * @returns {boolean}
 */
const isConfigured = () => {
  return !!(
    process.env.MAILCHIMP_API_KEY &&
    process.env.MAILCHIMP_SERVER_PREFIX &&
    process.env.MAILCHIMP_AUDIENCE_ID
  );
};

/**
 * Test Mailchimp connection
 * @returns {Promise<boolean>}
 */
const testConnection = async () => {
  const client = initMailchimp();

  if (!client) {
    return false;
  }

  try {
    const response = await client.ping.get();
    console.log('✅ Mailchimp connection successful:', response);
    return true;
  } catch (error) {
    console.error('❌ Mailchimp connection failed:', error.message);
    return false;
  }
};

module.exports = {
  addSubscriber,
  isConfigured,
  testConnection
};
