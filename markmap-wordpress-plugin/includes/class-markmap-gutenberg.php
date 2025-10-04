<?php
/**
 * Gutenberg block support for Markmap plugin
 */

// Prevent direct access
if (!defined('ABSPATH')) {
    exit;
}

class Markmap_Gutenberg {
    
    /**
     * Constructor
     */
    public function __construct() {
        add_action('init', array($this, 'register_block'));
        add_action('enqueue_block_editor_assets', array($this, 'enqueue_block_assets'));
    }
    
    /**
     * Register Gutenberg block
     */
    public function register_block() {
        if (!function_exists('register_block_type')) {
            return;
        }
        
        register_block_type('markmap/mindmap', array(
            'editor_script' => 'markmap-block-editor',
            'editor_style' => 'markmap-block-editor-style',
            'style' => 'markmap-block-style',
            'render_callback' => array($this, 'render_block'),
            'attributes' => array(
                'content' => array(
                    'type' => 'string',
                    'default' => ''
                ),
                'width' => array(
                    'type' => 'string',
                    'default' => get_option('markmap_default_width', '100%')
                ),
                'height' => array(
                    'type' => 'string',
                    'default' => get_option('markmap_default_height', '400px')
                ),
                'theme' => array(
                    'type' => 'string',
                    'default' => get_option('markmap_default_theme', 'default')
                ),
                'toolbar' => array(
                    'type' => 'boolean',
                    'default' => get_option('markmap_enable_toolbar', 'true') === 'true'
                ),
                'zoom' => array(
                    'type' => 'boolean',
                    'default' => get_option('markmap_enable_zoom', 'true') === 'true'
                ),
                'className' => array(
                    'type' => 'string',
                    'default' => ''
                )
            )
        ));
    }
    
    /**
     * Enqueue block editor assets
     */
    public function enqueue_block_assets() {
        wp_enqueue_script(
            'markmap-block-editor',
            MARKMAP_PLUGIN_URL . 'assets/js/markmap-block-editor.js',
            array('wp-blocks', 'wp-element', 'wp-editor', 'wp-components', 'wp-i18n'),
            MARKMAP_PLUGIN_VERSION,
            true
        );
        
        wp_enqueue_style(
            'markmap-block-editor-style',
            MARKMAP_PLUGIN_URL . 'assets/css/markmap-block-editor.css',
            array('wp-edit-blocks'),
            MARKMAP_PLUGIN_VERSION
        );
        
        wp_enqueue_style(
            'markmap-block-style',
            MARKMAP_PLUGIN_URL . 'assets/css/markmap-styles.css',
            array(),
            MARKMAP_PLUGIN_VERSION
        );
        
        // Localize script
        wp_localize_script('markmap-block-editor', 'markmapBlockConfig', array(
            'defaultWidth' => get_option('markmap_default_width', '100%'),
            'defaultHeight' => get_option('markmap_default_height', '400px'),
            'defaultTheme' => get_option('markmap_default_theme', 'default'),
            'defaultToolbar' => get_option('markmap_enable_toolbar', 'true') === 'true',
            'defaultZoom' => get_option('markmap_enable_zoom', 'true') === 'true',
            'themes' => array(
                'default' => __('Default', 'markmap-wp'),
                'dark' => __('Dark', 'markmap-wp'),
                'light' => __('Light', 'markmap-wp')
            )
        ));
    }
    
    /**
     * Render block on frontend
     */
    public function render_block($attributes, $content) {
        // Extract attributes
        $width = isset($attributes['width']) ? $attributes['width'] : get_option('markmap_default_width', '100%');
        $height = isset($attributes['height']) ? $attributes['height'] : get_option('markmap_default_height', '400px');
        $theme = isset($attributes['theme']) ? $attributes['theme'] : get_option('markmap_default_theme', 'default');
        $toolbar = isset($attributes['toolbar']) ? $attributes['toolbar'] : (get_option('markmap_enable_toolbar', 'true') === 'true');
        $zoom = isset($attributes['zoom']) ? $attributes['zoom'] : (get_option('markmap_enable_zoom', 'true') === 'true');
        $className = isset($attributes['className']) ? $attributes['className'] : '';
        $blockContent = isset($attributes['content']) ? $attributes['content'] : '';
        
        // Generate unique ID
        $id = 'markmap-block-' . uniqid();
        
        // Build CSS classes
        $classes = array('markmap', 'markmap-block');
        if (!empty($className)) {
            $classes[] = $className;
        }
        $class_string = implode(' ', $classes);
        
        // Build data attributes
        $data_attrs = array(
            'data-theme' => esc_attr($theme),
            'data-toolbar' => $toolbar ? 'true' : 'false',
            'data-zoom' => $zoom ? 'true' : 'false'
        );
        
        $data_string = '';
        foreach ($data_attrs as $key => $value) {
            $data_string .= ' ' . $key . '="' . $value . '"';
        }
        
        // Build style attribute
        $style = sprintf(
            'width: %s; height: %s;',
            esc_attr($width),
            esc_attr($height)
        );
        
        // Sanitize content
        $blockContent = wp_kses_post($blockContent);
        
        // Return HTML structure
        return sprintf(
            '<div id="%s" class="%s" style="%s"%s>%s</div>',
            esc_attr($id),
            esc_attr($class_string),
            esc_attr($style),
            $data_string,
            $blockContent
        );
    }
}
