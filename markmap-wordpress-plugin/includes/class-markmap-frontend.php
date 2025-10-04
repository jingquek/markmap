<?php
/**
 * Frontend functionality for Markmap plugin
 */

// Prevent direct access
if (!defined('ABSPATH')) {
    exit;
}

class Markmap_Frontend {
    
    /**
     * Constructor
     */
    public function __construct() {
        add_action('wp_head', array($this, 'add_meta_tags'));
        add_action('wp_footer', array($this, 'add_footer_scripts'));
        add_filter('the_content', array($this, 'process_content'), 20);
        add_action('wp_ajax_markmap_upload_file', array($this, 'handle_file_upload'));
        add_action('wp_ajax_nopriv_markmap_upload_file', array($this, 'handle_file_upload'));
    }
    
    /**
     * Add meta tags for markmap
     */
    public function add_meta_tags() {
        if (!$this->has_markmap_content()) {
            return;
        }
        
        echo '<meta name="markmap-plugin" content="enabled">' . "\n";
        echo '<meta name="markmap-version" content="' . MARKMAP_PLUGIN_VERSION . '">' . "\n";
    }
    
    /**
     * Add footer scripts
     */
    public function add_footer_scripts() {
        if (!$this->has_markmap_content()) {
            return;
        }
        
        // Add initialization script
        echo '<script type="text/javascript">' . "\n";
        echo 'jQuery(document).ready(function($) {' . "\n";
        echo '    if (typeof window.MarkmapFrontend !== "undefined") {' . "\n";
        echo '        window.MarkmapFrontend.initializeMarkmaps();' . "\n";
        echo '    }' . "\n";
        echo '});' . "\n";
        echo '</script>' . "\n";
    }
    
    /**
     * Process content for markmap shortcodes
     */
    public function process_content($content) {
        // Only process if we're in the main query and not in admin
        if (is_admin() || !is_main_query()) {
            return $content;
        }
        
        // Check if content contains markmap shortcodes
        if (strpos($content, '[markmap') === false && strpos($content, '[markmap_file') === false) {
            return $content;
        }
        
        // Add wrapper for better styling
        $content = $this->wrap_markmap_content($content);
        
        return $content;
    }
    
    /**
     * Wrap markmap content with additional styling
     */
    private function wrap_markmap_content($content) {
        // Add CSS classes to markmap containers
        $content = preg_replace_callback(
            '/<div[^>]*class="[^"]*markmap[^"]*"[^>]*>/',
            array($this, 'add_markmap_classes'),
            $content
        );
        
        return $content;
    }
    
    /**
     * Add CSS classes to markmap containers
     */
    private function add_markmap_classes($matches) {
        $div = $matches[0];
        
        // Add responsive class
        if (strpos($div, 'markmap-responsive') === false) {
            $div = str_replace('class="', 'class="markmap-responsive ', $div);
        }
        
        return $div;
    }
    
    /**
     * Check if current page has markmap content
     */
    private function has_markmap_content() {
        global $post;
        
        if (!$post) {
            return false;
        }
        
        return (
            has_shortcode($post->post_content, 'markmap') ||
            has_shortcode($post->post_content, 'markmap_file') ||
            has_block('markmap/mindmap', $post)
        );
    }
    
    /**
     * Handle file upload via AJAX
     */
    public function handle_file_upload() {
        // Verify nonce
        if (!wp_verify_nonce($_POST['nonce'], 'markmap_nonce')) {
            wp_die('Security check failed');
        }
        
        // Check user capabilities
        if (!current_user_can('upload_files')) {
            wp_die('Insufficient permissions');
        }
        
        // Check if file was uploaded
        if (!isset($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK) {
            wp_send_json_error('No file uploaded or upload error');
        }
        
        $file = $_FILES['file'];
        
        // Validate file type
        $allowed_types = array('text/markdown', 'text/plain', 'text/x-markdown');
        $file_type = wp_check_filetype($file['name']);
        
        if (!in_array($file['type'], $allowed_types) && !in_array($file_type['type'], $allowed_types)) {
            wp_send_json_error('Invalid file type. Only .md, .markdown, and .txt files are allowed.');
        }
        
        // Validate file size (max 1MB)
        if ($file['size'] > 1024 * 1024) {
            wp_send_json_error('File too large. Maximum size is 1MB.');
        }
        
        // Create upload directory
        $upload_dir = wp_upload_dir();
        $markmap_dir = $upload_dir['basedir'] . '/markmap';
        
        if (!file_exists($markmap_dir)) {
            wp_mkdir_p($markmap_dir);
        }
        
        // Generate unique filename
        $filename = sanitize_file_name($file['name']);
        $filename = wp_unique_filename($markmap_dir, $filename);
        $file_path = $markmap_dir . '/' . $filename;
        
        // Move uploaded file
        if (move_uploaded_file($file['tmp_name'], $file_path)) {
            wp_send_json_success(array(
                'filename' => $filename,
                'url' => $upload_dir['baseurl'] . '/markmap/' . $filename
            ));
        } else {
            wp_send_json_error('Failed to save file');
        }
    }
    
    /**
     * Get available markmap files
     */
    public function get_available_files() {
        $upload_dir = wp_upload_dir();
        $markmap_dir = $upload_dir['basedir'] . '/markmap';
        $files = array();
        
        if (is_dir($markmap_dir)) {
            $dir_files = scandir($markmap_dir);
            foreach ($dir_files as $file) {
                if ($file !== '.' && $file !== '..' && $this->is_markmap_file($file)) {
                    $files[] = array(
                        'name' => $file,
                        'path' => $markmap_dir . '/' . $file,
                        'url' => $upload_dir['baseurl'] . '/markmap/' . $file,
                        'size' => filesize($markmap_dir . '/' . $file),
                        'modified' => filemtime($markmap_dir . '/' . $file)
                    );
                }
            }
        }
        
        return $files;
    }
    
    /**
     * Check if file is a valid markmap file
     */
    private function is_markmap_file($filename) {
        $allowed_extensions = array('md', 'markdown', 'txt');
        $extension = strtolower(pathinfo($filename, PATHINFO_EXTENSION));
        return in_array($extension, $allowed_extensions);
    }
    
    /**
     * Get markmap statistics
     */
    public function get_markmap_stats() {
        $files = $this->get_available_files();
        $total_size = 0;
        
        foreach ($files as $file) {
            $total_size += $file['size'];
        }
        
        return array(
            'file_count' => count($files),
            'total_size' => $total_size,
            'files' => $files
        );
    }
}
