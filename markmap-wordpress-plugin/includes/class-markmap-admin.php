<?php
/**
 * Admin interface for Markmap plugin
 */

// Prevent direct access
if (!defined('ABSPATH')) {
    exit;
}

class Markmap_Admin {
    
    /**
     * Constructor
     */
    public function __construct() {
        add_action('admin_menu', array($this, 'add_admin_menu'));
        add_action('admin_init', array($this, 'register_settings'));
        add_action('admin_enqueue_scripts', array($this, 'enqueue_admin_assets'));
        add_filter('plugin_action_links_' . MARKMAP_PLUGIN_BASENAME, array($this, 'add_action_links'));
    }
    
    /**
     * Add admin menu
     */
    public function add_admin_menu() {
        add_options_page(
            __('Markmap Settings', 'markmap-wp'),
            __('Markmap', 'markmap-wp'),
            'manage_options',
            'markmap-settings',
            array($this, 'admin_page')
        );
    }
    
    /**
     * Register settings
     */
    public function register_settings() {
        register_setting('markmap_settings', 'markmap_default_width');
        register_setting('markmap_settings', 'markmap_default_height');
        register_setting('markmap_settings', 'markmap_default_theme');
        register_setting('markmap_settings', 'markmap_enable_toolbar');
        register_setting('markmap_settings', 'markmap_enable_zoom');
        register_setting('markmap_settings', 'markmap_cdn_enabled');
        register_setting('markmap_settings', 'markmap_custom_css');
        
        add_settings_section(
            'markmap_general',
            __('General Settings', 'markmap-wp'),
            array($this, 'general_section_callback'),
            'markmap_settings'
        );
        
        add_settings_field(
            'markmap_default_width',
            __('Default Width', 'markmap-wp'),
            array($this, 'width_field_callback'),
            'markmap_settings',
            'markmap_general'
        );
        
        add_settings_field(
            'markmap_default_height',
            __('Default Height', 'markmap-wp'),
            array($this, 'height_field_callback'),
            'markmap_settings',
            'markmap_general'
        );
        
        add_settings_field(
            'markmap_default_theme',
            __('Default Theme', 'markmap-wp'),
            array($this, 'theme_field_callback'),
            'markmap_settings',
            'markmap_general'
        );
        
        add_settings_field(
            'markmap_enable_toolbar',
            __('Enable Toolbar by Default', 'markmap-wp'),
            array($this, 'toolbar_field_callback'),
            'markmap_settings',
            'markmap_general'
        );
        
        add_settings_field(
            'markmap_enable_zoom',
            __('Enable Zoom by Default', 'markmap-wp'),
            array($this, 'zoom_field_callback'),
            'markmap_settings',
            'markmap_general'
        );
        
        add_settings_field(
            'markmap_cdn_enabled',
            __('Use CDN for Assets', 'markmap-wp'),
            array($this, 'cdn_field_callback'),
            'markmap_settings',
            'markmap_general'
        );
        
        add_settings_section(
            'markmap_advanced',
            __('Advanced Settings', 'markmap-wp'),
            array($this, 'advanced_section_callback'),
            'markmap_settings'
        );
        
        add_settings_field(
            'markmap_custom_css',
            __('Custom CSS', 'markmap-wp'),
            array($this, 'custom_css_field_callback'),
            'markmap_settings',
            'markmap_advanced'
        );
    }
    
    /**
     * Enqueue admin assets
     */
    public function enqueue_admin_assets($hook) {
        if ('settings_page_markmap-settings' !== $hook) {
            return;
        }
        
        wp_enqueue_style(
            'markmap-admin',
            MARKMAP_PLUGIN_URL . 'assets/css/markmap-admin.css',
            array(),
            MARKMAP_PLUGIN_VERSION
        );
        
        wp_enqueue_script(
            'markmap-admin',
            MARKMAP_PLUGIN_URL . 'assets/js/markmap-admin.js',
            array('jquery'),
            MARKMAP_PLUGIN_VERSION,
            true
        );
    }
    
    /**
     * Add action links to plugin list
     */
    public function add_action_links($links) {
        $settings_link = '<a href="' . admin_url('options-general.php?page=markmap-settings') . '">' . __('Settings', 'markmap-wp') . '</a>';
        array_unshift($links, $settings_link);
        return $links;
    }
    
    /**
     * Admin page
     */
    public function admin_page() {
        ?>
        <div class="wrap">
            <h1><?php echo esc_html(get_admin_page_title()); ?></h1>
            
            <div class="markmap-admin-header">
                <p><?php _e('Configure default settings for your mindmaps. These settings can be overridden in individual shortcodes and blocks.', 'markmap-wp'); ?></p>
            </div>
            
            <form method="post" action="options.php">
                <?php
                settings_fields('markmap_settings');
                do_settings_sections('markmap_settings');
                submit_button();
                ?>
            </form>
            
            <div class="markmap-admin-footer">
                <h3><?php _e('Usage Examples', 'markmap-wp'); ?></h3>
                <div class="markmap-examples">
                    <h4><?php _e('Shortcode Examples', 'markmap-wp'); ?></h4>
                    <pre><code>[markmap]
# Main Topic
## Subtopic 1
- Point 1
- Point 2
## Subtopic 2
- Point A
- Point B
[/markmap]</code></pre>
                    
                    <h4><?php _e('File-based Mindmap', 'markmap-wp'); ?></h4>
                    <pre><code>[markmap_file file="my-mindmap.md" width="100%" height="500px"]</code></pre>
                    
                    <h4><?php _e('Custom Settings', 'markmap-wp'); ?></h4>
                    <pre><code>[markmap width="100%" height="400px" theme="dark" toolbar="true" zoom="true"]
# Your content here
[/markmap]</code></pre>
                </div>
            </div>
        </div>
        <?php
    }
    
    /**
     * Section callbacks
     */
    public function general_section_callback() {
        echo '<p>' . __('Configure the default appearance and behavior of your mindmaps.', 'markmap-wp') . '</p>';
    }
    
    public function advanced_section_callback() {
        echo '<p>' . __('Advanced customization options for developers.', 'markmap-wp') . '</p>';
    }
    
    /**
     * Field callbacks
     */
    public function width_field_callback() {
        $value = get_option('markmap_default_width', '100%');
        echo '<input type="text" name="markmap_default_width" value="' . esc_attr($value) . '" class="regular-text" />';
        echo '<p class="description">' . __('Default width for mindmaps (e.g., 100%, 800px)', 'markmap-wp') . '</p>';
    }
    
    public function height_field_callback() {
        $value = get_option('markmap_default_height', '400px');
        echo '<input type="text" name="markmap_default_height" value="' . esc_attr($value) . '" class="regular-text" />';
        echo '<p class="description">' . __('Default height for mindmaps (e.g., 400px, 50vh)', 'markmap-wp') . '</p>';
    }
    
    public function theme_field_callback() {
        $value = get_option('markmap_default_theme', 'default');
        $themes = array(
            'default' => __('Default', 'markmap-wp'),
            'dark' => __('Dark', 'markmap-wp'),
            'light' => __('Light', 'markmap-wp')
        );
        
        echo '<select name="markmap_default_theme">';
        foreach ($themes as $key => $label) {
            echo '<option value="' . esc_attr($key) . '"' . selected($value, $key, false) . '>' . esc_html($label) . '</option>';
        }
        echo '</select>';
        echo '<p class="description">' . __('Default theme for mindmaps', 'markmap-wp') . '</p>';
    }
    
    public function toolbar_field_callback() {
        $value = get_option('markmap_enable_toolbar', 'true');
        echo '<input type="checkbox" name="markmap_enable_toolbar" value="true"' . checked($value, 'true', false) . ' />';
        echo '<p class="description">' . __('Show toolbar with zoom and export options by default', 'markmap-wp') . '</p>';
    }
    
    public function zoom_field_callback() {
        $value = get_option('markmap_enable_zoom', 'true');
        echo '<input type="checkbox" name="markmap_enable_zoom" value="true"' . checked($value, 'true', false) . ' />';
        echo '<p class="description">' . __('Enable zoom and pan functionality by default', 'markmap-wp') . '</p>';
    }
    
    public function cdn_field_callback() {
        $value = get_option('markmap_cdn_enabled', 'true');
        echo '<input type="checkbox" name="markmap_cdn_enabled" value="true"' . checked($value, 'true', false) . ' />';
        echo '<p class="description">' . __('Use CDN for faster loading (recommended)', 'markmap-wp') . '</p>';
    }
    
    public function custom_css_field_callback() {
        $value = get_option('markmap_custom_css', '');
        echo '<textarea name="markmap_custom_css" rows="10" cols="50" class="large-text code">' . esc_textarea($value) . '</textarea>';
        echo '<p class="description">' . __('Custom CSS to override default mindmap styles', 'markmap-wp') . '</p>';
    }
}
