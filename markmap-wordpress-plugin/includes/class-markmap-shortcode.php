<?php
/**
 * Shortcode handler for Markmap plugin
 */

// Prevent direct access
if (!defined('ABSPATH')) {
    exit;
}

class Markmap_Shortcode {
    
    /**
     * Constructor
     */
    public function __construct() {
        add_shortcode('markmap', array($this, 'render_markmap'));
        add_shortcode('markmap_file', array($this, 'render_markmap_from_file'));
    }
    
    /**
     * Render markmap shortcode
     */
    public function render_markmap($atts, $content = '') {
        // Parse attributes with defaults
        $atts = shortcode_atts(array(
            'width' => get_option('markmap_default_width', '100%'),
            'height' => get_option('markmap_default_height', '400px'),
            'theme' => get_option('markmap_default_theme', 'default'),
            'toolbar' => get_option('markmap_enable_toolbar', 'true'),
            'zoom' => get_option('markmap_enable_zoom', 'true'),
            'class' => '',
            'id' => ''
        ), $atts, 'markmap');
        
        // Sanitize content
        $content = wp_kses_post($content);
        
        if (empty($content)) {
            return '<p class="markmap-error">' . __('Error: No content provided for mindmap', 'markmap-wp') . '</p>';
        }
        
        // Generate unique ID
        $id = !empty($atts['id']) ? sanitize_html_class($atts['id']) : 'markmap-' . uniqid();
        
        // Build CSS classes
        $classes = array('markmap');
        if (!empty($atts['class'])) {
            $classes[] = sanitize_html_class($atts['class']);
        }
        $class_string = implode(' ', $classes);
        
        // Build data attributes
        $data_attrs = array(
            'data-theme' => esc_attr($atts['theme']),
            'data-toolbar' => esc_attr($atts['toolbar']),
            'data-zoom' => esc_attr($atts['zoom'])
        );
        
        $data_string = '';
        foreach ($data_attrs as $key => $value) {
            $data_string .= ' ' . $key . '="' . $value . '"';
        }
        
        // Build style attribute
        $style = sprintf(
            'width: %s; height: %s;',
            esc_attr($atts['width']),
            esc_attr($atts['height'])
        );
        
        // Return HTML structure
        return sprintf(
            '<div id="%s" class="%s" style="%s"%s>%s</div>',
            esc_attr($id),
            esc_attr($class_string),
            esc_attr($style),
            $data_string,
            $content
        );
    }
    
    /**
     * Render markmap from file
     */
    public function render_markmap_from_file($atts) {
        // Parse attributes
        $atts = shortcode_atts(array(
            'file' => '',
            'width' => get_option('markmap_default_width', '100%'),
            'height' => get_option('markmap_default_height', '400px'),
            'theme' => get_option('markmap_default_theme', 'default'),
            'toolbar' => get_option('markmap_enable_toolbar', 'true'),
            'zoom' => get_option('markmap_enable_zoom', 'true'),
            'class' => '',
            'id' => ''
        ), $atts, 'markmap_file');
        
        if (empty($atts['file'])) {
            return '<p class="markmap-error">' . __('Error: No file specified', 'markmap-wp') . '</p>';
        }
        
        // Security: Only allow files from uploads directory
        $upload_dir = wp_upload_dir();
        $markmap_dir = $upload_dir['basedir'] . '/markmap';
        $file_path = $markmap_dir . '/' . sanitize_file_name($atts['file']);
        
        // Check if file exists and is within allowed directory
        if (!file_exists($file_path) || strpos(realpath($file_path), realpath($markmap_dir)) !== 0) {
            return '<p class="markmap-error">' . __('Error: File not found or access denied', 'markmap-wp') . '</p>';
        }
        
        // Read file content
        $content = file_get_contents($file_path);
        if ($content === false) {
            return '<p class="markmap-error">' . __('Error: Could not read file', 'markmap-wp') . '</p>';
        }
        
        // Sanitize content
        $content = wp_kses_post($content);
        
        // Use the regular markmap shortcode with the file content
        return $this->render_markmap($atts, $content);
    }
    
    /**
     * Get allowed file extensions for markmap files
     */
    private function get_allowed_extensions() {
        return array('md', 'markdown', 'txt');
    }
    
    /**
     * Validate file extension
     */
    private function is_allowed_file($filename) {
        $allowed_extensions = $this->get_allowed_extensions();
        $extension = strtolower(pathinfo($filename, PATHINFO_EXTENSION));
        return in_array($extension, $allowed_extensions);
    }
    
    /**
     * Get markmap files from upload directory
     */
    public function get_available_files() {
        $upload_dir = wp_upload_dir();
        $markmap_dir = $upload_dir['basedir'] . '/markmap';
        $files = array();
        
        if (is_dir($markmap_dir)) {
            $dir_files = scandir($markmap_dir);
            foreach ($dir_files as $file) {
                if ($file !== '.' && $file !== '..' && $this->is_allowed_file($file)) {
                    $files[] = $file;
                }
            }
        }
        
        return $files;
    }
}
