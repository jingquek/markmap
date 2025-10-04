# Markmap WordPress Plugin - Testing Instructions

This document provides comprehensive instructions for testing the Markmap WordPress plugin after implementing the fixes for D3.js SVG length resolution errors.

## 🚀 Quick Start

### 1. Plugin Activation
1. Ensure the Markmap plugin is installed and activated in WordPress
2. Go to **Settings > Markmap** to configure default options
3. Enable CDN loading (recommended) or use local assets

### 2. Testing the Examples

#### Option A: HTML Test Page (Standalone)
1. Open `example-markmap-page.html` in a web browser
2. The page should display 4 working mindmaps
3. Check browser console for any errors
4. Verify that mindmaps are interactive (zoom, pan, toolbar)

#### Option B: WordPress Integration
1. Create a new page or post in WordPress
2. Copy and paste the shortcode examples below
3. Publish the page
4. View the page - mindmaps should render properly

## 📝 Shortcode Examples

### Basic Mindmap
```markdown
[markmap]
# Project Structure
## Frontend
- React Components
- CSS Styling
## Backend
- API Endpoints
- Database
[/markmap]
```

### Custom Styled Mindmap
```markdown
[markmap theme="dark" toolbar="true" zoom="true" width="100%" height="500px"]
# Custom Mindmap
## Features
- Dark theme
- Interactive controls
## Content
- Hierarchical structure
[/markmap]
```

### File-Based Mindmap
```markdown
[markmap_file file="example-mindmap-content.md" theme="default" toolbar="true"]
```

## 🔧 Configuration Options

### Shortcode Attributes
- `width` - Container width (default: 100%)
- `height` - Container height (default: 400px)
- `theme` - Theme name (default: default)
- `toolbar` - Show toolbar (default: true)
- `zoom` - Enable zoom (default: true)
- `class` - Additional CSS classes
- `id` - Custom container ID

### Plugin Settings (WordPress Admin)
- **Default Width**: Container width for new mindmaps
- **Default Height**: Container height for new mindmaps
- **Default Theme**: Color theme for mindmaps
- **Enable Toolbar**: Show zoom/pan controls
- **Enable Zoom**: Allow mouse wheel zooming
- **CDN Enabled**: Use CDN for faster loading

## 🐛 Troubleshooting

### Common Issues

#### 1. "Markmap library not loaded"
**Symptoms**: Mindmaps don't render, console shows library errors
**Solution**:
- Check that D3.js and markmap scripts are loading
- Verify CDN connectivity
- Try switching between CDN and local assets

#### 2. SVG Length Resolution Errors
**Symptoms**: Console shows D3.js SVGLength errors (should be fixed)
**Solution**:
- Ensure containers have explicit dimensions before rendering
- Check that the fixes in `markmap-init.js` are applied
- Verify staggered initialization is working

#### 3. Mindmap Not Displaying
**Symptoms**: Container appears but no content renders
**Solution**:
- Check markdown syntax in content
- Verify shortcode is properly closed
- Check browser console for JavaScript errors
- Ensure no conflicting CSS

### Debug Commands
Add these to your page for debugging:

```javascript
// Check dependencies
console.log('D3 available:', typeof d3 !== 'undefined');
console.log('Markmap available:', typeof window.markmap !== 'undefined');
console.log('renderAllUnder available:', typeof window.markmap?.renderAllUnder === 'function');

// Check containers
console.log('Mindmap containers:', document.querySelectorAll('.markmap').length);

// Force re-initialization
if (typeof window.MarkmapInit !== 'undefined') {
    window.MarkmapInit.refresh();
}
```

## 📋 Test Checklist

- [ ] Plugin activates without errors
- [ ] Settings page loads correctly
- [ ] Basic shortcode renders mindmap
- [ ] Custom attributes work (theme, toolbar, zoom)
- [ ] Multiple mindmaps on same page work
- [ ] Mindmaps are interactive (zoom, pan)
- [ ] No console errors during rendering
- [ ] Responsive design works
- [ ] File-based mindmaps work
- [ ] Error handling displays proper messages

## 🎯 Expected Behavior

After implementing the fixes:

1. **No SVG Length Errors**: D3.js should not throw SVGLength resolution errors
2. **Proper Rendering**: Mindmaps should display with correct hierarchy and styling
3. **Interactive Features**: Zoom, pan, and toolbar should work
4. **Responsive Design**: Mindmaps should adapt to container sizes
5. **Error Handling**: Graceful fallbacks when content is invalid

## 📁 File Structure

```
markmap-wordpress-plugin/
├── assets/
│   ├── js/
│   │   ├── markmap-frontend.js    # Main frontend logic (FIXED)
│   │   └── markmap-init.js        # Initialization logic (FIXED)
│   └── css/
│       └── markmap-styles.css     # Styling (ENHANCED)
├── includes/
│   └── class-markmap-assets.php   # Asset loading (FIXED)
├── example-markmap-page.html      # Standalone test page (NEW)
├── example-mindmap-content.md     # Sample content file (NEW)
└── TESTING-INSTRUCTIONS.md        # This file (NEW)
```

## 🔄 Testing Workflow

1. **Install Plugin**: Upload and activate in WordPress
2. **Configure Settings**: Set defaults in admin panel
3. **Test Shortcodes**: Create page with example shortcodes
4. **Verify Rendering**: Check that mindmaps display correctly
5. **Test Interactivity**: Verify zoom, pan, and toolbar work
6. **Check Responsiveness**: Test on different screen sizes
7. **Debug Issues**: Use console commands if problems occur

## 📞 Support

If you encounter issues:
1. Check the troubleshooting section above
2. Verify all fixes are applied correctly
3. Test with the standalone HTML file first
4. Check browser console for detailed error messages
5. Ensure WordPress and plugin versions are compatible
