# YouTube PDF Landing Page

A modern, minimal landing page for distributing free PDF value pages to YouTube visitors with email capture and Mailchimp integration.

## Features

- Modern minimal design with smooth animations
- Email capture with Mailchimp integration
- PDF download functionality
- Form validation (client & server-side)
- Analytics tracking
- Mobile-responsive design
- Security best practices (Helmet, CORS)
- Error handling

## Tech Stack

**Frontend:**
- HTML5, CSS3, Vanilla JavaScript
- Google Fonts (Inter)
- CSS Grid & Flexbox
- CSS animations

**Backend:**
- Node.js & Express.js
- Mailchimp Marketing API
- Express Validator
- Helmet (security)
- Morgan (logging)

## Project Structure

```
youtube-pdf-landing/
├── public/
│   ├── index.html              # Main landing page
│   ├── css/
│   │   └── styles.css          # Styles (modern minimal)
│   ├── js/
│   │   └── main.js             # Form handling & interactions
│   └── assets/
│       ├── pdf/
│       │   └── free-guide.pdf  # Your PDF file (add this)
│       └── images/             # Optional images
├── server/
│   ├── server.js               # Express server
│   ├── routes/
│   │   └── api.js              # API endpoints
│   └── utils/
│       ├── mailchimp.js        # Mailchimp integration
│       └── analytics.js        # Analytics tracking
├── .env.example                # Environment variables template
├── .gitignore
├── package.json
└── README.md
```

## Setup Instructions

### 1. Install Dependencies

```bash
cd youtube-pdf-landing
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` and add your Mailchimp credentials:

```env
PORT=3000
NODE_ENV=development

MAILCHIMP_API_KEY=your_mailchimp_api_key_here
MAILCHIMP_SERVER_PREFIX=us1
MAILCHIMP_AUDIENCE_ID=your_audience_id_here
```

**Finding Your Mailchimp Credentials:**

1. **API Key:**
   - Go to Mailchimp Account > Extras > API keys
   - Create a new API key or use an existing one

2. **Server Prefix:**
   - Look at your Mailchimp API key or account URL
   - It will be something like `us1`, `us2`, `us3`, etc.
   - Example: If your URL is `https://us1.admin.mailchimp.com`, use `us1`

3. **Audience ID:**
   - Go to Audience > Settings > Audience name and defaults
   - Copy the "Audience ID" (it looks like: `a1b2c3d4e5`)

### 3. Add Your PDF File

Place your PDF file in the `/public/assets/pdf/` directory:

```bash
# Add your PDF file
cp /path/to/your/guide.pdf public/assets/pdf/free-guide.pdf
```

### 4. Customize the Landing Page

Edit `/public/index.html` to customize:

- Page title and meta description
- Headline and subheadline
- Benefits list
- Stats/social proof numbers
- YouTube channel links
- Brand name in footer

### 5. Run the Application

**Development mode (with auto-restart):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

The server will start on `http://localhost:3000`

## API Endpoints

### POST `/api/subscribe`
Submit email and get PDF download link

**Request Body:**
```json
{
  "email": "user@example.com",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Thank you for subscribing! Your download is ready.",
  "downloadUrl": "/api/download?token=..."
}
```

### GET `/api/download?token=<token>`
Download the PDF file

### GET `/api/analytics`
Get analytics data (downloads, subscribers)

### GET `/api/health`
Health check endpoint

## Deployment

### Deploy to Your Own Server

1. **Upload files to your server:**
```bash
rsync -avz --exclude 'node_modules' ./ user@yourserver.com:/path/to/app
```

2. **Install dependencies on server:**
```bash
ssh user@yourserver.com
cd /path/to/app
npm install --production
```

3. **Set up environment variables:**
```bash
nano .env
# Add your production credentials
```

4. **Run with PM2 (recommended):**
```bash
npm install -g pm2
pm2 start server/server.js --name "pdf-landing"
pm2 save
pm2 startup
```

5. **Set up Nginx reverse proxy (optional):**
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### Alternative: Deploy to Heroku

```bash
# Install Heroku CLI and login
heroku login

# Create new app
heroku create your-app-name

# Set environment variables
heroku config:set MAILCHIMP_API_KEY=your_key
heroku config:set MAILCHIMP_SERVER_PREFIX=us1
heroku config:set MAILCHIMP_AUDIENCE_ID=your_id

# Deploy
git push heroku main

# Open app
heroku open
```

## Customization Guide

### Change Colors

Edit `/public/css/styles.css` and modify CSS variables:

```css
:root {
    --primary: #6366f1;        /* Main brand color */
    --primary-dark: #4f46e5;   /* Darker shade */
    --secondary: #10b981;      /* Success/accent color */
    /* ... */
}
```

### Add YouTube Video

1. Uncomment the video section in `index.html`
2. Replace `YOUR_VIDEO_ID` with your YouTube video ID
3. Remove `style="display: none;"` from the video section

### Add Custom Logo

1. Add your logo image to `/public/assets/images/`
2. Update the HTML to include your logo in the header

### Integrate Google Analytics

Add this code before `</head>` in `index.html`:

```html
<!-- Google Analytics -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'GA_MEASUREMENT_ID');
</script>
```

## Testing

### Test Mailchimp Connection

```bash
node -e "require('./server/utils/mailchimp').testConnection()"
```

### Test API Endpoints

```bash
# Health check
curl http://localhost:3000/api/health

# Submit email
curl -X POST http://localhost:3000/api/subscribe \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","firstName":"Test","lastName":"User"}'
```

## Security Considerations

- Never commit `.env` file to version control
- Use HTTPS in production
- Add rate limiting for API endpoints (optional)
- Implement CAPTCHA for form submission (optional)
- Regularly update dependencies: `npm update`

## Troubleshooting

**Mailchimp integration not working:**
- Verify API key is correct
- Check server prefix matches your account
- Ensure Audience ID is correct
- Check Mailchimp API status

**PDF download fails:**
- Ensure PDF file exists at `/public/assets/pdf/free-guide.pdf`
- Check file permissions
- Verify file is not corrupted

**Form submission errors:**
- Check browser console for JavaScript errors
- Verify API endpoint is accessible
- Check server logs for errors

## Analytics

View analytics data at: `http://localhost:3000/api/analytics`

**Note:** In production, add authentication to protect this endpoint.

## Support

For issues or questions:
- Check the troubleshooting section
- Review server logs
- Contact support

## License

MIT License - Feel free to use for personal or commercial projects.

---

Built with ❤️ for YouTube creators
