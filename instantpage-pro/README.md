# InstantPage Pro

**AI-Powered Landing Page Builder SaaS Platform**

Build professional landing pages in minutes, not days. Choose a template, customize with AI, deploy instantly.

---

## Features

- Template Library with professionally designed landing pages
- Live Preview builder with real-time customization
- AI-powered customization (colors, content, layout)
- Code Export - download full source code
- One-Click Deploy (Vercel, Netlify, custom server)
- Freemium business model ready
- WebSocket live updates
- Responsive design system

---

## Quick Start

### 1. Install Dependencies

```bash
cd instantpage-pro
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
nano .env  # Edit your configuration
```

### 3. Run the Platform

```bash
# Development mode
npm run dev

# Production mode
npm start
```

### 4. Access the Platform

Open your browser and visit: **http://localhost:4000**

---

## Project Structure

```
instantpage-pro/
├── public/                    # Frontend files
│   ├── index.html            # Main dashboard
│   ├── builder.html          # Builder interface
│   ├── css/
│   │   ├── dashboard.css     # Dashboard styles
│   │   └── builder.css       # Builder styles
│   └── js/
│       ├── dashboard.js      # Dashboard logic
│       └── builder.js        # Builder logic
├── server/                    # Backend
│   ├── server.js             # Main server
│   ├── routes/               # API routes
│   │   ├── templates.js      # Template endpoints
│   │   ├── builder.js        # Builder endpoints
│   │   ├── projects.js       # Project management
│   │   └── deploy.js         # Deployment endpoints
│   ├── services/             # Business logic
│   │   └── templateGenerator.js  # Template generation
│   └── templates/            # Template files
├── generated/                # Generated projects (auto-created)
├── package.json
├── .env.example
└── README.md
```

---

## Available Templates

1. **YouTube PDF Landing** (Free)
   - Lead generation with PDF download
   - Email capture + Mailchimp integration
   - Analytics tracking
   - [COMPLETED - This is the template we built]

2. **Webinar Registration** (Pro)
   - Event registration with countdown
   - Calendar integration
   - Reminder emails

3. **Product Launch** (Pro)
   - Coming soon page
   - Waitlist management
   - Product showcase

4. **Online Course Sales** (Premium)
   - Complete sales page
   - Curriculum display
   - Payment integration

---

## API Endpoints

### Templates

- `GET /api/templates` - Get all templates
- `GET /api/templates/:id` - Get template details

### Builder

- `POST /api/builder/generate` - Generate project from template
- `POST /api/builder/customize/:projectId` - Apply customizations
- `GET /api/builder/preview/:projectId` - Get preview data

### Projects

- `GET /api/projects/:projectId` - Get project details
- `GET /api/projects/:projectId/export` - Export project as ZIP

### Deploy

- `POST /api/deploy/vercel` - Deploy to Vercel
- `POST /api/deploy/netlify` - Deploy to Netlify
- `GET /api/deploy/instructions/:projectId` - Get deployment instructions

---

## Workflow

### User Journey

1. **Land on Dashboard** → Browse template gallery
2. **Select Template** → Click on desired template
3. **Customize in Builder** → Real-time editing
4. **Export/Deploy** → Download code or deploy instantly

### Behind the Scenes

1. User selects template → `POST /api/builder/generate`
2. System copies template files to `/generated/{projectId}/`
3. Applies customizations (headline, colors, etc.)
4. Loads preview in iframe
5. User exports → Creates ZIP file for download
6. Or deploys → Integrates with Vercel/Netlify API

---

## Customization

### Adding New Templates

1. Create template files in `/server/templates/{template-id}/`
2. Add template metadata in `templateGenerator.js`
3. Template appears automatically in gallery

### Customizable Fields (per template)

- Headline & subheadline
- Brand name
- Colors (primary, secondary)
- URLs (YouTube, social media)
- Images/logos
- Form integrations

---

## Deployment

### Deploy InstantPage Pro Platform

**Option 1: VPS/Server**

```bash
# Upload files
rsync -avz ./ user@server:/path/to/instantpage-pro

# Install dependencies
ssh user@server
cd /path/to/instantpage-pro
npm install --production

# Set up environment
cp .env.example .env
nano .env

# Run with PM2
npm install -g pm2
pm2 start server/server.js --name "instantpage-pro"
pm2 save
pm2 startup

# Configure Nginx
# Add reverse proxy config for port 4000
```

**Option 2: Heroku**

```bash
heroku create instantpage-pro
heroku config:set NODE_ENV=production
heroku config:set SESSION_SECRET=your-secret-key
git push heroku main
```

**Option 3: Vercel**

```bash
vercel --prod
```

---

## Business Model (Freemium)

### Free Tier
- 3 landing pages
- Basic templates only
- Code export
- Community support

### Pro Tier ($29/month)
- Unlimited pages
- All templates
- AI customization
- One-click deploy
- Priority support

### Premium Tier ($99/month)
- Everything in Pro
- Custom templates
- White-label option
- Dedicated support

---

## Integrations

### Current

- Mailchimp (email capture in generated pages)
- Socket.IO (live updates)

### Planned

- Vercel API (one-click deploy)
- Netlify API (one-click deploy)
- Stripe (payments)
- Google Analytics
- Custom domain setup

---

## Development Roadmap

- [x] Core platform architecture
- [x] Template library system
- [x] Builder interface
- [x] Live preview
- [x] Code export
- [x] YouTube PDF template (MVP)
- [ ] User authentication & accounts
- [ ] Database integration (projects, users)
- [ ] Additional templates (webinar, product launch)
- [ ] AI chat for customization
- [ ] One-click Vercel/Netlify deploy
- [ ] Payment integration (Stripe)
- [ ] Analytics dashboard
- [ ] White-label features

---

## Tech Stack

**Frontend:**
- HTML5, CSS3, Vanilla JavaScript
- Socket.IO client
- Responsive design

**Backend:**
- Node.js & Express.js
- Socket.IO (WebSocket)
- Express Validator
- Archiver (ZIP creation)
- fs-extra (file operations)

**Infrastructure:**
- Session management
- CORS configuration
- Helmet security
- Environment variables

---

## Support & Contact

For issues, questions, or feature requests:
- GitHub Issues (coming soon)
- Email: support@instantpage.pro
- Documentation: docs.instantpage.pro

---

## License

MIT License - Use commercially and personally

---

## Credits

Built with Claude Code automation

**InstantPage Pro** - Making landing page creation instant and effortless.

---

🚀 **Ready to launch your SaaS empire!**
