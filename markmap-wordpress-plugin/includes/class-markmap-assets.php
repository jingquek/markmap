<?php
/**
 * Asset management for Markmap plugin
 */

// Prevent direct access
if (!defined('ABSPATH')) {
    exit;
}

class Markmap_Assets {
    
    /**
     * Constructor
     */
    public function __construct() {
        add_action('wp_enqueue_scripts', array($this, 'enqueue_frontend_assets'));
        add_action('admin_enqueue_scripts', array($this, 'enqueue_admin_assets'));
        add_action('wp_head', array($this, 'add_custom_css'));
    }
    
    /**
     * Enqueue frontend assets
     */
    public function enqueue_frontend_assets() {
        // Only enqueue if needed
        if (!$this->should_enqueue_assets()) {
            return;
        }
        
        $use_cdn = get_option('markmap_cdn_enabled', 'true') === 'true';
        
        if ($use_cdn) {
            $this->enqueue_cdn_assets();
        } else {
            $this->enqueue_local_assets();
        }
        
        // Enqueue custom frontend script
        wp_enqueue_script(
            'markmap-frontend',
            MARKMAP_PLUGIN_URL . 'assets/js/markmap-frontend.js',
            array('jquery'),
            MARKMAP_PLUGIN_VERSION,
            true
        );
        
        // Enqueue initialization script
        wp_enqueue_script(
            'markmap-init',
            MARKMAP_PLUGIN_URL . 'assets/js/markmap-init.js',
            array('markmap-autoloader'),
            MARKMAP_PLUGIN_VERSION,
            true
        );
        
        // Localize script
        wp_localize_script('markmap-frontend', 'markmapConfig', array(
            'ajaxUrl' => admin_url('admin-ajax.php'),
            'nonce' => wp_create_nonce('markmap_nonce'),
            'defaultTheme' => get_option('markmap_default_theme', 'default'),
            'defaultToolbar' => get_option('markmap_enable_toolbar', 'true') === 'true',
            'defaultZoom' => get_option('markmap_enable_zoom', 'true') === 'true'
        ));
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
     * Enqueue CDN assets
     */
    private function enqueue_cdn_assets() {
        // D3.js from CDN with proper module handling
        wp_enqueue_script(
            'd3',
            'https://cdn.jsdelivr.net/npm/d3@7/dist/d3.min.js',
            array(),
            '7.0.0',
            true
        );
        
        // Add script attributes for proper loading
        add_filter('script_loader_tag', array($this, 'add_script_attributes'), 10, 3);
        
        // Add configuration script before autoloader
        wp_add_inline_script('d3', $this->get_autoloader_config(), 'before');
        
        // Markmap autoloader from CDN (includes all dependencies)
        wp_enqueue_script(
            'markmap-autoloader',
            'https://cdn.jsdelivr.net/npm/markmap-autoloader@latest/dist/index.min.js',
            array('d3'),
            null,
            true
        );
        
        // CSS from CDN
        wp_enqueue_style(
            'markmap-toolbar-css',
            'https://cdn.jsdelivr.net/npm/markmap-toolbar@latest/dist/style.css',
            array(),
            null
        );
    }
    
    /**
     * Enqueue local assets
     */
    private function enqueue_local_assets() {
        // D3.js local copy
        wp_enqueue_script(
            'd3',
            MARKMAP_PLUGIN_URL . 'assets/vendor/d3.min.js',
            array(),
            '7.0.0',
            true
        );
        
        // Add script attributes for proper loading
        add_filter('script_loader_tag', array($this, 'add_script_attributes'), 10, 3);
        
        // Add configuration script before autoloader
        wp_add_inline_script('d3', $this->get_autoloader_config(), 'before');
        
        // Markmap autoloader local copy (includes all dependencies)
        wp_enqueue_script(
            'markmap-autoloader',
            MARKMAP_PLUGIN_URL . 'assets/vendor/markmap-autoloader.min.js',
            array('d3'),
            MARKMAP_PLUGIN_VERSION,
            true
        );
        
        // CSS local copies
        wp_enqueue_style(
            'markmap-toolbar-css',
            MARKMAP_PLUGIN_URL . 'assets/vendor/markmap-toolbar.css',
            array(),
            MARKMAP_PLUGIN_VERSION
        );
    }
    
    /**
     * Add custom CSS
     */
    public function add_custom_css() {
        $custom_css = get_option('markmap_custom_css', '');
        if (!empty($custom_css)) {
            echo '<style type="text/css" id="markmap-custom-css">' . "\n";
            echo wp_strip_all_tags($custom_css) . "\n";
            echo '</style>' . "\n";
        }
    }
    
    /**
     * Check if assets should be enqueued
     */
    private function should_enqueue_assets() {
        global $post;
        
        if (is_admin()) {
            return false;
        }
        
        // Check if current page/post contains markmap shortcodes or blocks
        if (is_a($post, 'WP_Post') && (
            has_shortcode($post->post_content, 'markmap') ||
            has_shortcode($post->post_content, 'markmap_file') ||
            has_block('markmap/mindmap', $post)
        )) {
            return true;
        }
        
        // Check if we're in a widget or other context
        if (is_active_widget(false, false, 'text') && (
            strpos(get_option('widget_text'), '[markmap') !== false ||
            strpos(get_option('widget_text'), '[markmap_file') !== false
        )) {
            return true;
        }
        
        return false;
    }
    
    /**
     * Get asset version for cache busting
     */
    private function get_asset_version($handle) {
        if (defined('WP_DEBUG') && WP_DEBUG) {
            return time();
        }
        return MARKMAP_PLUGIN_VERSION;
    }
    
    /**
     * Add script attributes for proper module loading
     */
    public function add_script_attributes($tag, $handle, $src) {
        // Add crossorigin and integrity attributes for CDN scripts
        if (strpos($src, 'cdn.jsdelivr.net') !== false) {
            $tag = str_replace('<script ', '<script crossorigin="anonymous" ', $tag);
        }
        
        // Add defer attribute for markmap scripts
        if (strpos($handle, 'markmap') !== false) {
            $tag = str_replace('<script ', '<script defer ', $tag);
        }
        
        return $tag;
    }
    
    /**
     * Get autoloader configuration script
     */
    private function get_autoloader_config() {
        $default_theme = get_option('markmap_default_theme', 'default');
        $enable_toolbar = get_option('markmap_enable_toolbar', 'true') === 'true';
        $enable_zoom = get_option('markmap_enable_zoom', 'true') === 'true';
        
        return "
        window.markmap = {
            autoLoader: {
                theme: '" . esc_js($default_theme) . "',
                toolbar: " . ($enable_toolbar ? 'true' : 'false') . ",
                zoom: " . ($enable_zoom ? 'true' : 'false') . ",
                manual: false
            }
        };";
    }
    
    /**
     * Add preload hints for critical assets
     */
    public function add_preload_hints() {
        if (!$this->should_enqueue_assets()) {
            return;
        }
        
        $use_cdn = get_option('markmap_cdn_enabled', 'true') === 'true';
        
        if ($use_cdn) {
            echo '<link rel="preload" href="https://cdn.jsdelivr.net/npm/d3@7/dist/d3.min.js" as="script" crossorigin="anonymous">' . "\n";
            echo '<link rel="preload" href="https://cdn.jsdelivr.net/npm/markmap-autoloader@latest/dist/index.min.js" as="script" crossorigin="anonymous">' . "\n";
        } else {
            echo '<link rel="preload" href="' . MARKMAP_PLUGIN_URL . 'assets/vendor/d3.min.js" as="script">' . "\n";
            echo '<link rel="preload" href="' . MARKMAP_PLUGIN_URL . 'assets/vendor/markmap-autoloader.min.js" as="script">' . "\n";
        }
    }
}
