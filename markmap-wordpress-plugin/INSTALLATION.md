# Installation Guide

This guide will walk you through installing and setting up the Markmap WordPress Plugin.

## Prerequisites

Before installing the plugin, ensure your WordPress installation meets these requirements:

- **WordPress Version**: 5.0 or higher
- **PHP Version**: 7.4 or higher
- **MySQL Version**: 5.6 or higher (or MariaDB 10.1+)
- **Memory Limit**: 128MB or higher (256MB recommended)
- **Upload Directory**: Writable permissions for `/wp-content/uploads/`

## Installation Methods

### Method 1: WordPress Admin Dashboard (Recommended)

1. **Download the Plugin**
   - Download the plugin ZIP file from the releases page
   - Save it to your computer

2. **Upload via WordPress Admin**
   - Log in to your WordPress admin dashboard
   - Navigate to **Plugins > Add New**
   - Click **Upload Plugin**
   - Choose the downloaded ZIP file
   - Click **Install Now**

3. **Activate the Plugin**
   - After installation, click **Activate Plugin**
   - You'll see a success message

### Method 2: FTP Upload

1. **Extract the Plugin**
   - Extract the downloaded ZIP file
   - You should have a `markmap-wordpress-plugin` folder

2. **Upload via FTP**
   - Connect to your website via FTP
   - Navigate to `/wp-content/plugins/`
   - Upload the `markmap-wordpress-plugin` folder

3. **Activate via WordPress Admin**
   - Log in to your WordPress admin
   - Go to **Plugins**
   - Find "Markmap for WordPress" and click **Activate**

### Method 3: WP-CLI (Advanced Users)

```bash
# Download and install
wp plugin install /path/to/markmap-wordpress-plugin.zip --activate

# Or install from directory
wp plugin install /path/to/markmap-wordpress-plugin --activate
```

## Initial Setup

### 1. Configure Basic Settings

After activation, configure your plugin settings:

1. **Navigate to Settings**
   - Go to **Settings > Markmap** in your WordPress admin

2. **Set Default Values**
   - **Default Width**: Set your preferred width (e.g., `100%`, `800px`)
   - **Default Height**: Set your preferred height (e.g., `400px`, `50vh`)
   - **Default Theme**: Choose between `default`, `dark`, or `light`
   - **Enable Toolbar**: Toggle the toolbar on/off by default
   - **Enable Zoom**: Toggle zoom functionality on/off by default
   - **Use CDN**: Enable CDN for faster loading (recommended)

3. **Save Settings**
   - Click **Save Changes**

### 2. Test the Installation

Create a test post to verify everything works:

1. **Create a New Post**
   - Go to **Posts > Add New**

2. **Add a Mindmap Block**
   - Click the **+** button to add a block
   - Search for "Mindmap" or find it in the Media category
   - Add some sample Markdown content:

```markdown
# Main Topic
## Subtopic 1
- Point 1
- Point 2
## Subtopic 2
- Point A
- Point B
```

3. **Preview and Publish**
   - Click **Preview** to see your mindmap
   - If everything looks good, click **Publish**

## File Upload Setup

### Create Upload Directory

The plugin needs a directory for uploaded markmap files:

1. **Automatic Creation**
   - The plugin creates `/wp-content/uploads/markmap/` automatically
   - If it fails, create it manually with proper permissions

2. **Manual Creation** (if needed)
   ```bash
   mkdir -p /path/to/wordpress/wp-content/uploads/markmap
   chmod 755 /path/to/wordpress/wp-content/uploads/markmap
   ```

### Upload Files

1. **Via WordPress Admin**
   - Go to **Media > Add New**
   - Upload `.md`, `.markdown`, or `.txt` files
   - Move them to the markmap directory

2. **Via FTP**
   - Upload files directly to `/wp-content/uploads/markmap/`
   - Ensure proper file permissions

## Configuration Options

### Basic Settings

| Setting | Description | Default | Options |
|---------|-------------|---------|---------|
| Default Width | Width for new mindmaps | 100% | Any CSS unit |
| Default Height | Height for new mindmaps | 400px | Any CSS unit |
| Default Theme | Visual theme | default | default, dark, light |
| Enable Toolbar | Show toolbar by default | true | true, false |
| Enable Zoom | Enable zoom by default | true | true, false |
| Use CDN | Load assets from CDN | true | true, false |

### Advanced Settings

| Setting | Description | Example |
|---------|-------------|---------|
| Custom CSS | Additional styling | `.markmap { border-radius: 8px; }` |

## Troubleshooting Installation

### Common Issues

#### 1. Plugin Activation Fails

**Symptoms**: Error message during activation
**Solutions**:
- Check PHP version (requires 7.4+)
- Increase memory limit to 256MB
- Check file permissions
- Deactivate conflicting plugins

#### 2. Assets Not Loading

**Symptoms**: Mindmaps not displaying
**Solutions**:
- Check if CDN is accessible
- Switch to local assets in settings
- Clear any caching plugins
- Check browser console for errors

#### 3. File Upload Issues

**Symptoms**: Cannot upload markmap files
**Solutions**:
- Check upload directory permissions
- Verify file type restrictions
- Check PHP upload limits
- Ensure sufficient disk space

#### 4. JavaScript Errors

**Symptoms**: Mindmaps not rendering
**Solutions**:
- Check browser compatibility
- Disable conflicting plugins
- Check for JavaScript errors in console
- Verify D3.js is loading

### Debug Mode

Enable WordPress debug mode for detailed error messages:

```php
// Add to wp-config.php
define('WP_DEBUG', true);
define('WP_DEBUG_LOG', true);
define('WP_DEBUG_DISPLAY', false);
```

Check debug logs at `/wp-content/debug.log`

### File Permissions

Ensure proper file permissions:

```bash
# Plugin directory
chmod 755 /wp-content/plugins/markmap-wordpress-plugin

# Upload directory
chmod 755 /wp-content/uploads/markmap

# Files
chmod 644 /wp-content/plugins/markmap-wordpress-plugin/*
```

## Performance Optimization

### 1. Enable Caching

- Install a caching plugin (WP Rocket, W3 Total Cache, etc.)
- Configure object caching if available
- Enable browser caching

### 2. Use CDN

- Enable CDN in plugin settings
- Consider using a CDN service (Cloudflare, MaxCDN, etc.)
- Optimize images and assets

### 3. Database Optimization

- Regular database cleanup
- Optimize database tables
- Remove unused plugins and themes

## Security Considerations

### 1. File Upload Security

- Only allow trusted users to upload files
- Regularly scan uploaded files
- Use security plugins for additional protection

### 2. User Permissions

- Limit admin access to trusted users
- Use strong passwords
- Enable two-factor authentication

### 3. Regular Updates

- Keep WordPress updated
- Update plugins regularly
- Monitor security advisories

## Uninstallation

### Remove Plugin Data

1. **Deactivate Plugin**
   - Go to **Plugins**
   - Deactivate "Markmap for WordPress"

2. **Delete Plugin**
   - Click **Delete** to remove plugin files

3. **Clean Up** (Optional)
   - Remove uploaded markmap files
   - Delete custom CSS if added
   - Remove any custom code

### Data Preservation

- Plugin settings are removed on deletion
- Uploaded files remain in `/wp-content/uploads/markmap/`
- No database tables are created (settings use WordPress options)

## Support

If you encounter issues during installation:

1. **Check Requirements**: Verify all prerequisites are met
2. **Review Error Messages**: Check for specific error details
3. **Test Environment**: Try on a fresh WordPress installation
4. **Contact Support**: Reach out with detailed error information

## Next Steps

After successful installation:

1. **Read the Documentation**: Review the main README.md
2. **Explore Features**: Try the Gutenberg block and shortcodes
3. **Customize Settings**: Adjust default settings to your needs
4. **Create Content**: Start building mindmaps for your site
5. **Share Feedback**: Let us know how it works for you

## Additional Resources

- [Plugin Documentation](README.md)
- [Usage Examples](README.md#usage)
- [Troubleshooting Guide](README.md#troubleshooting)
- [Developer Documentation](README.md#development)
- [GitHub Repository](https://github.com/markmap/markmap-wordpress-plugin)
