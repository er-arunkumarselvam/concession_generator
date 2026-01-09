# Railway Medical Concession Certificate Generator

A production-ready web application for generating Indian Railway Medical Travel Concession Certificates with absolute layout accuracy.

## Features

- ✅ Generate official Railway Medical Concession Certificates
- ✅ Support for both Outward and Return journey types  
- ✅ **Compact single-page form layout** (no decorative header/footer)
- ✅ **Disease type dropdown** with 13 medical conditions
- ✅ **DD-MM-YYYY date format** for easy manual entry
- ✅ Print-based PDF generation matching official templates
- ✅ Dynamic field injection with exact positioning
- ✅ Form validation for all required fields
- ✅ Responsive, accessible UI optimized for hospital staff
- ✅ Automatic date defaulting (editable)
- ✅ With/Without Attender toggle
- ✅ Professional, modern design

## Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **PDF Generation**: [pdf-lib](https://pdf-lib.js.org/) v1.17.1
- **Fonts**: Inter (Google Fonts), Helvetica, Times Roman
- **Design**: Custom CSS with modern design system

## Installation & Setup

### Option 1: Direct Browser Access (No Installation Required)

1. Simply open `index.html` in a modern web browser (Chrome, Firefox, Edge)
2. The application will load with all dependencies from CDN
3. Start filling the form and generating certificates

### Option 2: Local Development Server

1. **Install dependencies** (optional, for development):
   ```bash
   npm install
   ```

2. **Start development server**:
   ```bash
   npm run dev
   ```

3. **Access the application**:
   Open your browser to `http://localhost:3000`

## Usage Guide

### Step 1: Select Journey Type
- Choose between **Outward Journey** or **Return Journey**

### Step 2: Fill Patient Details
- **Patient Name**: Full name (e.g., Mr.PANDISELVAM)
- **N.C. Number**: Certificate number (e.g., 415/18)
- **Age**: Patient's age (1-120)
- **Gender**: Select from dropdown

### Step 3: Select Attender Option
- **With Attender**: Certificate includes attender
- **Without Attender**: Certificate for patient only

### Step 4: Enter Hospital & Station Details
- **Hospital Name**: e.g., Govt.Stanley Hospital
- **Station Name**: e.g., Dindigul
- **Railway Zone**: Southern or Northern Railway

### Step 5: Enter Journey Details
- **From Station**: Starting station (e.g., DINDIGUL(Station))
- **To Station**: Destination station (e.g., CHENNAI EGMORE(Station))
- **Place**: Location (e.g., Chennai)
- **Date**: Automatically defaults to today, can be edited

### Step 6: Generate & Download
- Click **"Generate Certificate"** button
- PDF will be automatically downloaded with a descriptive filename
- Filename format: `Railway_Concession_[JourneyType]_[PatientName]_[NCNumber].pdf`

## PDF Generation Technical Details

### Approach
The application uses **pdf-lib** to create PDFs from scratch with absolute positioning. This ensures:
- Pixel-perfect accuracy matching official templates
- No dependency on external PDF templates
- Full control over text placement and formatting
- Cross-browser compatibility

### Layout Specifications
- **Page Size**: A4 (595.28 x 841.89 points)
- **Margins**: 50pt on all sides
- **Fonts**: Helvetica, Helvetica-Bold for official appearance
- **Font Sizes**: 8-10pt matching original documents
- **Line Heights**: Carefully calibrated to match reference PDFs

### Dynamic Fields
The following fields are dynamically injected at exact coordinates:
- N.C. Number (top right)
- Journey Type (OUTWARD/RETURN, centered)
- Patient Name (bold, inline)
- Age and Gender
- Station Name
- Railway Zone
- From/To Stations
- Hospital Name
- Place
- Date
- Attender Status (boxed, top right)

### Static Content
All static text (legal disclaimers, notes, certification language) is preserved exactly as in the official templates, including:
- Original spelling and formatting
- Line breaks and spacing
- Multi-line descriptions
- Footer notes and validity information

## Project Structure

```
concessionform_generator/
├── index.html          # Main HTML structure
├── styles.css          # Design system and styling
├── app.js             # Form logic and validation
├── pdf-generator.js   # PDF creation engine
├── package.json       # Project metadata
└── README.md          # This file
```

## Browser Compatibility

- ✅ Google Chrome (recommended)
- ✅ Mozilla Firefox
- ✅ Microsoft Edge
- ✅ Safari (macOS/iOS)

## Validation Rules

- All fields marked with (*) are required
- Age must be between 1-120
- Date must be selected
- Gender and Railway Zone must be selected from dropdown

## Important Notes

1. **Layout Accuracy**: The generated PDFs precisely match the official Railway Medical Concession Certificate templates
2. **No Editing**: Once downloaded, PDFs are final and cannot be edited (maintain document integrity)
3. **Validity**: Certificates are valid for three months from date of issue
4. **Official Use**: Generated certificates are designed for submission to railway offices

## Security & Privacy

- No data is stored or transmitted to any server
- All PDF generation happens locally in the browser
- No personal information is collected or retained
- Completely offline-capable after initial page load

## Support & Troubleshooting

### PDF Not Generating
- Ensure JavaScript is enabled in your browser
- Check browser console for errors
- Try using a different modern browser

### Layout Issues
- The application uses standard fonts available in pdf-lib
- PDFs should render identically across all platforms

### Form Validation Errors
- Ensure all required fields are filled
- Check that age is a valid number
- Verify date is selected

## License

MIT License - Free for personal and commercial use

## Credits

Developed as a specialized tool for hospital staff and patients to generate accurate Railway Medical Concession Certificates compliant with Indian Railway requirements.

---

**Version**: 1.0.0  
**Last Updated**: January 8, 2026
