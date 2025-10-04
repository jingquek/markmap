# Markmap for WordPress

Convert Markdown content to interactive mindmaps directly in your WordPress posts and pages using the powerful [markmap](https://markmap.js.org) library.

## Features

- 🧠 **Interactive Mindmaps**: Create beautiful, interactive mindmaps from Markdown content
- 📝 **Gutenberg Block**: Native Gutenberg block for easy mindmap creation
- 🔧 **Shortcodes**: Flexible shortcode system for mindmap embedding
- 🎨 **Multiple Themes**: Default, dark, and light themes
- 📱 **Responsive Design**: Works perfectly on all devices
- ⚡ **Performance Optimized**: Conditional loading and CDN support
- 🔒 **Security First**: Proper sanitization and file upload restrictions
- 🌐 **Multilingual Ready**: Translation-ready with proper text domains

## Installation

1. Download the plugin files
2. Upload the `markmap-wordpress-plugin` folder to `/wp-content/plugins/`
3. Activate the plugin through the 'Plugins' menu in WordPress
4. Configure your settings in Settings > Markmap

## Usage

### Gutenberg Block

1. Add a new block in the Gutenberg editor
2. Search for "Mindmap" or find it in the Media category
3. Enter your Markdown content in the text area
4. Configure width, height, theme, and other options in the block settings
5. Preview your mindmap before publishing

### Shortcodes

#### Basic Mindmap
```
[markmap]
# Main Topic
## Subtopic 1
- Point 1
- Point 2
## Subtopic 2
- Point A
- Point B
[/markmap]
```

#### Custom Settings
```
[markmap width="100%" height="500px" theme="dark" toolbar="true" zoom="true"]
# Your content here
[/markmap]
```

#### File-based Mindmap
```
[markmap_file file="my-mindmap.md" width="100%" height="400px"]
```

### Markdown Syntax

The plugin supports standard Markdown syntax for creating mindmap structures:

```markdown
# Main Topic (Level 1)
## Subtopic (Level 2)
### Sub-subtopic (Level 3)
- Bullet point
- Another bullet point
## Another Subtopic
- More content
```

## Configuration

### Default Settings

Navigate to **Settings > Markmap** to configure:

- **Default Width**: Set the default width for mindmaps
- **Default Height**: Set the default height for mindmaps
- **Default Theme**: Choose between default, dark, and light themes
- **Enable Toolbar**: Show/hide the toolbar by default
- **Enable Zoom**: Enable/disable zoom functionality by default
- **Use CDN**: Toggle between CDN and local assets
- **Custom CSS**: Add custom styling

### File Management

Upload `.md`, `.markdown`, or `.txt` files to the `/wp-content/uploads/markmap/` directory to use them with the `[markmap_file]` shortcode.

## Shortcode Parameters

| Parameter | Description | Default | Options |
|-----------|-------------|---------|---------|
| `width` | Width of the mindmap | 100% | Any valid CSS unit |
| `height` | Height of the mindmap | 400px | Any valid CSS unit |
| `theme` | Visual theme | default | default, dark, light |
| `toolbar` | Show toolbar | true | true, false |
| `zoom` | Enable zoom | true | true, false |
| `class` | Additional CSS class | - | Any valid CSS class |
| `id` | Custom ID | auto-generated | Any valid HTML ID |

## Gutenberg Block Attributes

The Gutenberg block supports all shortcode parameters plus:

- **Content**: The Markdown content for the mindmap
- **className**: Additional CSS class for styling

## Customization

### Custom CSS

Add custom CSS in **Settings > Markmap > Advanced Settings**:

```css
.markmap {
    border-radius: 8px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.markmap-theme-dark {
    background: #1a1a1a;
}
```

### Hooks and Filters

The plugin provides several hooks for developers:

```php
// Modify default settings
add_filter('markmap_default_width', function($width) {
    return '90%';
});

// Add custom CSS
add_action('markmap_custom_css', function() {
    echo '<style>.markmap { border: 2px solid #0073aa; }</style>';
});
```

## Performance

- **Conditional Loading**: Assets only load when mindmaps are present
- **CDN Support**: Use CDN for faster loading (recommended)
- **Caching Friendly**: Compatible with WordPress caching plugins
- **Optimized Assets**: Minified CSS and JavaScript

## Browser Support

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## Security

- **File Upload Restrictions**: Only allows specific file types
- **Content Sanitization**: All content is properly sanitized
- **Nonce Verification**: AJAX requests are protected
- **Capability Checks**: Proper permission checks for file uploads

## Troubleshooting

### Common Issues

1. **Mindmaps not displaying**
   - Check if the markmap library is loading
   - Verify your Markdown syntax
   - Check browser console for JavaScript errors

2. **File upload issues**
   - Ensure proper file permissions
   - Check file size limits
   - Verify file type is allowed

3. **Styling issues**
   - Check for CSS conflicts
   - Verify custom CSS syntax
   - Test with default theme

### Debug Mode

Enable WordPress debug mode to see detailed error messages:

```php
define('WP_DEBUG', true);
define('WP_DEBUG_LOG', true);
```

## Development

### Building Assets

The plugin includes pre-built assets, but you can rebuild them:

```bash
# Install dependencies
npm install

# Build assets
npm run build
```

### Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## Changelog

### Version 1.0.0
- Initial release
- Gutenberg block support
- Shortcode functionality
- Multiple themes
- File upload support
- Admin interface
- Responsive design

## License

This plugin is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

## Credits

- Built with [markmap](https://markmap.js.org) library
- Powered by [D3.js](https://d3js.org/)
- WordPress integration and plugin architecture

## Support

For support, feature requests, or bug reports, please visit the [GitHub repository](https://github.com/markmap/markmap-wordpress-plugin) or contact the plugin author.

## Roadmap

- [ ] Additional themes
- [ ] Export functionality
- [ ] Collaboration features
- [ ] Advanced customization options
- [ ] Integration with popular page builders
- [ ] Analytics and usage tracking
