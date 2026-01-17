# Meme Generator

A simple, web-based meme generator that allows you to create memes by adding text to images.

## Features

- 📷 **Image Upload**: Upload any image as a template
- ✏️ **Text Overlay**: Add top and bottom text to your images
- 🎨 **Customizable Text**: 
  - White text with black border (classic meme style)
  - Adjustable text size (20-80px)
- 💾 **Download**: Save your meme as a PNG image
- 📱 **Responsive Design**: Works on desktop and mobile devices

## How to Use

1. **Open the Application**
   - Simply open `index.html` in your web browser
   - No installation or build process required!

2. **Upload an Image**
   - Click the "📷 Choose Image" button
   - Select an image file from your computer

3. **Add Text**
   - Enter your top text in the "Top Text" field
   - Enter your bottom text in the "Bottom Text" field
   - Adjust the text size using the slider (20-80px)

4. **Download Your Meme**
   - Click the "💾 Download Meme" button
   - Your meme will be saved as `meme.png`

## Technical Details

- **Technology**: Vanilla HTML, CSS, and JavaScript
- **Canvas API**: Used for image manipulation and text rendering
- **No Dependencies**: Pure client-side application, no frameworks or libraries required
- **Browser Support**: Works in all modern browsers (Chrome, Firefox, Safari, Edge)

## File Structure

```
meme-generator/
├── index.html      # Main HTML structure
├── styles.css      # Application styling
├── script.js       # Core functionality
└── README.md       # This file
```

## Text Styling

The meme generator uses:
- **Font**: Impact (fallback to Arial Black)
- **Text Color**: White (#FFFFFF)
- **Border Color**: Black (#000000)
- **Border Width**: Automatically scaled with text size
- **Alignment**: Centered horizontally

## Browser Compatibility

This application uses standard web APIs and should work in:
- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Opera (latest)

## Notes

- Images are processed entirely in your browser - nothing is uploaded to any server
- The canvas maintains the original image dimensions
- Text updates in real-time as you type or adjust settings

Enjoy creating memes! 🎭
