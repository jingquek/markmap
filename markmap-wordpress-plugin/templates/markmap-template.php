<?php
/**
 * Template for displaying markmap content
 * This template can be used to create custom markmap pages
 */

// Prevent direct access
if (!defined('ABSPATH')) {
    exit;
}

// Get the content
$content = get_the_content();
$title = get_the_title();

// Get markmap settings
$width = get_option('markmap_default_width', '100%');
$height = get_option('markmap_default_height', '400px');
$theme = get_option('markmap_default_theme', 'default');
$toolbar = get_option('markmap_enable_toolbar', 'true') === 'true';
$zoom = get_option('markmap_enable_zoom', 'true') === 'true';

// Generate unique ID
$id = 'markmap-' . get_the_ID();
?>

<!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
    <meta charset="<?php bloginfo('charset'); ?>">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title><?php echo esc_html($title); ?> - <?php bloginfo('name'); ?></title>
    <?php wp_head(); ?>
</head>
<body <?php body_class('markmap-template'); ?>>

<div class="markmap-page">
    <header class="markmap-header">
        <h1 class="markmap-title"><?php echo esc_html($title); ?></h1>
    </header>
    
    <main class="markmap-content">
        <div id="<?php echo esc_attr($id); ?>" 
             class="markmap" 
             style="width: <?php echo esc_attr($width); ?>; height: <?php echo esc_attr($height); ?>;"
             data-theme="<?php echo esc_attr($theme); ?>"
             data-toolbar="<?php echo $toolbar ? 'true' : 'false'; ?>"
             data-zoom="<?php echo $zoom ? 'true' : 'false'; ?>">
            <?php echo wp_kses_post($content); ?>
        </div>
    </main>
    
    <footer class="markmap-footer">
        <p><?php _e('Interactive mindmap created with Markmap for WordPress', 'markmap-wp'); ?></p>
    </footer>
</div>

<?php wp_footer(); ?>

<style>
.markmap-page {
    max-width: 1200px;
    margin: 0 auto;
    padding: 20px;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.markmap-header {
    text-align: center;
    margin-bottom: 30px;
}

.markmap-title {
    font-size: 2.5em;
    color: #333;
    margin: 0;
}

.markmap-content {
    margin-bottom: 30px;
}

.markmap-footer {
    text-align: center;
    color: #666;
    font-size: 0.9em;
    border-top: 1px solid #eee;
    padding-top: 20px;
}

@media (max-width: 768px) {
    .markmap-page {
        padding: 10px;
    }
    
    .markmap-title {
        font-size: 2em;
    }
}
</style>

</body>
</html>
