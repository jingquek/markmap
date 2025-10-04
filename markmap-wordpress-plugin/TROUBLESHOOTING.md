# Troubleshooting Guide

This guide helps you resolve common issues with the Markmap WordPress Plugin.

## Common JavaScript Errors

### 1. "exports is not defined" Error

**Problem**: This error occurs when JavaScript modules are not properly loaded.

**Solution**:
```javascript
// The plugin now uses the markmap-autoloader which handles all dependencies
// Make sure you're using the latest version of the plugin
```

**Check**:
- Verify you're using the markmap-autoloader script
- Ensure no conflicting JavaScript is loaded
- Check browser console for other errors

### 2. "Cannot use import statement outside a module" Error

**Problem**: ES6 modules are being loaded in a non-module context.

**Solution**:
- The plugin now uses the autoloader which handles module loading
- No manual imports are needed

### 3. "Markmap library not available" Error

**Problem**: The markmap library failed to load or initialize.

**Solutions**:

1. **Check Script Loading Order**:
```php
// Ensure scripts are loaded in correct order
wp_enqueue_script('d3', '...', array(), '7.0.0', true);
wp_enqueue_script('markmap-autoloader', '...', array('d3'), null, true);
```

2. **Verify CDN Access**:
```javascript
// Test if CDN is accessible
fetch('https://cdn.jsdelivr.net/npm/d3@7/dist/d3.min.js')
  .then(response => console.log('D3 CDN accessible:', response.ok))
  .catch(error => console.error('D3 CDN error:', error));
```

3. **Use Local Assets**:
- Go to Settings > Markmap
- Disable "Use CDN for Assets"
- This will use local copies instead

### 4. D3.js SVG Length Resolution Error

**Problem**: `Failed to read the 'value' property from 'SVGLength'`

**Solution**:
```css
/* Add these styles to fix SVG issues */
.markmap svg {
    width: 100%;
    height: 100%;
    display: block;
}

.markmap svg text {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 14px;
    fill: currentColor;
}
```

## Debugging Steps

### 1. Enable Debug Mode

Add to your `wp-config.php`:
```php
define('WP_DEBUG', true);
define('WP_DEBUG_LOG', true);
define('WP_DEBUG_DISPLAY', false);
```

### 2. Check Browser Console

Open browser developer tools and look for:
- JavaScript errors
- Network failures
- Script loading issues

### 3. Test with Debug HTML

Use the included `debug-test.html` file to test markmap functionality:
1. Open `debug-test.html` in your browser
2. Check the debug information
3. Verify all libraries load correctly

### 4. Check Network Tab

In browser developer tools:
1. Go to Network tab
2. Reload the page
3. Look for failed requests (red entries)
4. Check if CDN resources are loading

## Common Solutions

### Solution 1: Clear Caching

1. **Clear WordPress Cache**:
   - If using caching plugins, clear all caches
   - W3 Total Cache, WP Rocket, etc.

2. **Clear Browser Cache**:
   - Hard refresh (Ctrl+F5 or Cmd+Shift+R)
   - Clear browser cache completely

3. **Clear CDN Cache**:
   - If using Cloudflare or similar CDN
   - Purge cache for your domain

### Solution 2: Check File Permissions

```bash
# Ensure proper permissions
chmod 755 /wp-content/plugins/markmap-wordpress-plugin/
chmod 644 /wp-content/plugins/markmap-wordpress-plugin/*
chmod 755 /wp-content/uploads/markmap/
```

### Solution 3: Disable Conflicting Plugins

1. Deactivate all plugins except Markmap
2. Test if mindmaps work
3. Reactivate plugins one by one
4. Identify the conflicting plugin

### Solution 4: Switch to Local Assets

1. Go to **Settings > Markmap**
2. Uncheck **"Use CDN for Assets"**
3. Save settings
4. Test mindmaps

### Solution 5: Update Plugin

1. Download the latest version
2. Deactivate current plugin
3. Delete old plugin files
4. Upload new version
5. Activate plugin

## Advanced Debugging

### 1. Manual Script Loading

Add this to your theme's `functions.php` (temporarily):
```php
function debug_markmap_scripts() {
    if (is_admin()) return;
    
    echo '<script>console.log("D3 available:", typeof window.d3 !== "undefined");</script>';
    echo '<script>console.log("Markmap available:", typeof window.markmap !== "undefined");</script>';
}
add_action('wp_footer', 'debug_markmap_scripts');
```

### 2. Check Script Dependencies

```javascript
// Add to browser console
console.log('D3 version:', window.d3?.version);
console.log('Markmap available:', typeof window.markmap);
console.log('Autoloader available:', typeof window.markmap?.renderAllUnder);
```

### 3. Test with Minimal Content

Create a simple test post with minimal markmap content:
```
[markmap]
# Test
## Simple
- Point 1
[/markmap]
```

## Browser Compatibility

### Supported Browsers
- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

### Known Issues
- **Internet Explorer**: Not supported
- **Older Safari**: May have SVG issues
- **Mobile Safari**: Some touch events may not work

## Performance Issues

### 1. Slow Loading

**Causes**:
- Large markmap files
- Slow CDN
- Too many mindmaps on one page

**Solutions**:
- Use local assets instead of CDN
- Optimize markmap content
- Limit mindmaps per page
- Enable caching

### 2. Memory Issues

**Causes**:
- Very large mindmaps
- Too many mindmaps
- Browser memory limits

**Solutions**:
- Split large mindmaps
- Use pagination
- Optimize content

## Getting Help

### 1. Check Plugin Status

Go to **Settings > Markmap** and verify:
- All settings are correct
- Default values are set
- No error messages

### 2. Test in Different Environment

- Try on a fresh WordPress installation
- Test with default theme
- Test with minimal plugins

### 3. Collect Debug Information

When reporting issues, include:
- WordPress version
- PHP version
- Plugin version
- Browser and version
- Error messages from console
- Steps to reproduce

### 4. Contact Support

If issues persist:
1. Check the GitHub repository for known issues
2. Create a detailed bug report
3. Include debug information
4. Provide steps to reproduce

## Prevention

### 1. Regular Updates

- Keep WordPress updated
- Update plugins regularly
- Update the Markmap plugin

### 2. Backup Before Changes

- Backup your site before updates
- Test changes on staging site
- Keep backups of working configurations

### 3. Monitor Performance

- Use performance monitoring tools
- Check for JavaScript errors regularly
- Monitor site speed

### 4. Use Best Practices

- Don't overload pages with too many mindmaps
- Optimize markmap content
- Use appropriate themes
- Keep plugins updated

## Quick Fixes Checklist

- [ ] Clear all caches
- [ ] Check browser console for errors
- [ ] Verify CDN accessibility
- [ ] Try local assets instead of CDN
- [ ] Disable conflicting plugins
- [ ] Check file permissions
- [ ] Update plugin to latest version
- [ ] Test with minimal content
- [ ] Check browser compatibility
- [ ] Verify WordPress and PHP versions
