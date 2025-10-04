<?php
/**
 * Plugin Name: Markmap for WordPress
 * Plugin URI: https://github.com/markmap/markmap-wordpress-plugin
 * Description: Convert Markdown content to interactive mindmaps using the markmap library. Create beautiful, interactive mindmaps directly in your WordPress posts and pages.
 * Version: 1.0.0
 * Author: Markmap Team
 * Author URI: https://markmap.js.org
 * License: MIT
 * License URI: https://opensource.org/licenses/MIT
 * Text Domain: markmap-wp
 * Domain Path: /languages
 * Requires at least: 5.0
 * Tested up to: 6.4
 * Requires PHP: 7.4
 * Network: false
 */

// Prevent direct access
if (!defined('ABSPATH')) {
    exit;
}

// Define plugin constants
define('MARKMAP_PLUGIN_VERSION', '1.0.0');
define('MARKMAP_PLUGIN_URL', plugin_dir_url(__FILE__));
define('MARKMAP_PLUGIN_PATH', plugin_dir_path(__FILE__));
define('MARKMAP_PLUGIN_BASENAME', plugin_basename(__FILE__));

// Include required files
require_once MARKMAP_PLUGIN_PATH . 'includes/class-markmap-admin.php';
require_once MARKMAP_PLUGIN_PATH . 'includes/class-markmap-frontend.php';
require_once MARKMAP_PLUGIN_PATH . 'includes/class-markmap-shortcode.php';
require_once MARKMAP_PLUGIN_PATH . 'includes/class-markmap-assets.php';
require_once MARKMAP_PLUGIN_PATH . 'includes/class-markmap-gutenberg.php';

/**
 * Main Markmap Plugin Class
 */
class Markmap_Plugin {
    
    /**
     * Single instance of the plugin
     */
    private static $instance = null;
    
    /**
     * Get single instance
     */
    public static function get_instance() {
        if (null === self::$instance) {
            self::$instance = new self();
        }
        return self::$instance;
    }
    
    /**
     * Constructor
     */
    private function __construct() {
        add_action('init', array($this, 'init'));
        add_action('plugins_loaded', array($this, 'load_textdomain'));
        register_activation_hook(__FILE__, array($this, 'activate'));
        register_deactivation_hook(__FILE__, array($this, 'deactivate'));
    }
    
    /**
     * Initialize plugin
     */
    public function init() {
        // Initialize components
        new Markmap_Admin();
        new Markmap_Frontend();
        new Markmap_Shortcode();
        new Markmap_Assets();
        new Markmap_Gutenberg();
        
        // Add action hooks
        add_action('wp_enqueue_scripts', array($this, 'maybe_enqueue_assets'));
    }
    
    /**
     * Load plugin textdomain
     */
    public function load_textdomain() {
        load_plugin_textdomain(
            'markmap-wp',
            false,
            dirname(MARKMAP_PLUGIN_BASENAME) . '/languages'
        );
    }
    
    /**
     * Plugin activation
     */
    public function activate() {
        // Create upload directory for markmap files
        $upload_dir = wp_upload_dir();
        $markmap_dir = $upload_dir['basedir'] . '/markmap';
        
        if (!file_exists($markmap_dir)) {
            wp_mkdir_p($markmap_dir);
        }
        
        // Add default options
        add_option('markmap_default_width', '100%');
        add_option('markmap_default_height', '400px');
        add_option('markmap_default_theme', 'default');
        add_option('markmap_enable_toolbar', 'true');
        add_option('markmap_enable_zoom', 'true');
        add_option('markmap_cdn_enabled', 'true');
        
        // Flush rewrite rules
        flush_rewrite_rules();
    }
    
    /**
     * Plugin deactivation
     */
    public function deactivate() {
        // Flush rewrite rules
        flush_rewrite_rules();
    }
    
    /**
     * Conditionally enqueue assets based on content
     */
    public function maybe_enqueue_assets() {
        global $post;
        
        if (is_admin()) {
            return;
        }
        
        // Check if current page/post contains markmap shortcodes or blocks
        if (is_a($post, 'WP_Post') && (
            has_shortcode($post->post_content, 'markmap') ||
            has_shortcode($post->post_content, 'markmap_file') ||
            has_block('markmap/mindmap', $post)
        )) {
            wp_enqueue_script('markmap-autoloader');
            wp_enqueue_style('markmap-styles');
        }
    }
}

// Initialize the plugin
Markmap_Plugin::get_instance();
