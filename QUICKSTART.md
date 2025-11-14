# Quick Start Guide

Get your landing page up and running in 5 minutes!

## Step 1: Install Dependencies (1 min)

```bash
npm install
```

## Step 2: Configure Environment (2 min)

```bash
# Copy the example file
cp .env.example .env

# Edit the file and add your Mailchimp credentials
nano .env  # or use your preferred text editor
```

**Minimum required variables:**
```env
MAILCHIMP_API_KEY=your_key_here
MAILCHIMP_SERVER_PREFIX=us1
MAILCHIMP_AUDIENCE_ID=your_id_here
```

**Don't have Mailchimp credentials yet?**
- You can test the app without Mailchimp (emails won't be saved)
- Sign up at https://mailchimp.com for a free account

## Step 3: Add Your PDF (30 sec)

```bash
# Copy your PDF to the correct location
cp /path/to/your/guide.pdf public/assets/pdf/free-guide.pdf
```

## Step 4: Customize Content (1 min)

Edit `public/index.html` and change:
- Line 47: Your headline
- Line 52: Your subheadline
- Lines 60-76: Your benefits
- Line 233: Your YouTube link
- Line 232: Your brand name

## Step 5: Run the App (30 sec)

```bash
# Development mode
npm run dev

# Production mode
npm start
```

Visit: **http://localhost:3000**

## Next Steps

- Test form submission
- Verify Mailchimp integration
- Customize colors in `public/css/styles.css`
- Deploy to your server

## Need Help?

Check the full [README.md](README.md) for detailed instructions.

---

That's it! Your landing page is ready. 🎉
