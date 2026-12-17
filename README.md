# SG' Facture

A lightweight, free, client-side invoicing web application built with React and Vite. Create, customize, preview, and export clean A4 invoices directly in your browser—no backend or account required.

## Features

- **Real-time Invoice Editor**: Edit issuer and client details, invoice number, issue date, line items (reference, description, unit, quantity, unit price), VAT rate, and payment terms inline.
- **Multi-Currency Support**: Built-in support for EUR (€), USD ($), GBP (£), and MGA (Ar), with automatic **amount-in-words** conversion in French.
- **Customizable Styling**:
  - Custom brand logo upload
  - Accent color picker with preset palettes and automatic readable contrast
  - Choice of font (`Sans-serif`, `Serif`, `Mono`), text size, table header style, total block style (`Solid`, `Outline`, `Line`), and page margins
- **Per-Field Formatting**: Toggle bold, italic, label layout (side-by-side or stacked), and visibility directly on fields using a floating toolbar.
- **Modular Blocks**: Add custom sections such as notes, bank details, or legal notices.
- **Local Persistence**: Automatically saves your draft in `localStorage`.
- **Preview & Export**:
  - Distraction-free A4 preview mode
  - One-click **PDF download** powered by `@react-pdf/renderer` (lazy-loaded on demand)
  - Print-ready CSS for browser printing / saving as PDF

## Tech Stack

- **Frontend**: React, Vite
- **PDF Generation**: `@react-pdf/renderer`
- **Utilities**: `date-fns`, `n2words`, `lucide-react`
- **Deployment**: GitHub Pages via GitHub Actions

## Getting Started

```bash
# Install dependencies
npm install

# Run the development server
npm run dev

# Build for production
npm run build

# Preview the production build locally
npm run preview
```
