# PDF Files

Place your PDF file(s) here.

## Default PDF File

The application expects a file named `free-guide.pdf` in this directory.

**To add your PDF:**

1. Copy your PDF file to this directory
2. Rename it to `free-guide.pdf`, or
3. Update the filename in `/server/routes/api.js` (line ~86)

**Example:**
```bash
cp /path/to/your/awesome-guide.pdf ./free-guide.pdf
```

## Multiple PDFs

To offer multiple PDFs:

1. Add your PDF files to this directory
2. Modify the API route to handle different PDF selections
3. Update the frontend to show PDF options

## File Requirements

- **Format:** PDF
- **Size:** Recommended < 10MB for fast downloads
- **Naming:** Use lowercase with hyphens (e.g., `my-guide.pdf`)
