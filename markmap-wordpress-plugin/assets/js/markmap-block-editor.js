/**
 * Gutenberg block editor JavaScript for Markmap plugin
 */

(function() {
    'use strict';
    
    var el = wp.element.createElement;
    var Fragment = wp.element.Fragment;
    var useState = wp.element.useState;
    var useEffect = wp.element.useEffect;
    var useRef = wp.element.useRef;
    
    var registerBlockType = wp.blocks.registerBlockType;
    var RichText = wp.blockEditor.RichText;
    var InspectorControls = wp.blockEditor.InspectorControls;
    var PanelBody = wp.components.PanelBody;
    var TextControl = wp.components.TextControl;
    var SelectControl = wp.components.SelectControl;
    var ToggleControl = wp.components.ToggleControl;
    var Placeholder = wp.components.Placeholder;
    var Button = wp.components.Button;
    var TextareaControl = wp.components.TextareaControl;
    
    var __ = wp.i18n.__;
    var _x = wp.i18n._x;
    
    registerBlockType('markmap/mindmap', {
        title: __('Mindmap', 'markmap-wp'),
        description: __('Create interactive mindmaps from Markdown content.', 'markmap-wp'),
        icon: 'grid-view',
        category: 'media',
        keywords: [
            __('mindmap', 'markmap-wp'),
            __('mind map', 'markmap-wp'),
            __('diagram', 'markmap-wp'),
            __('visualization', 'markmap-wp')
        ],
        supports: {
            html: false,
            align: ['wide', 'full']
        },
        attributes: {
            content: {
                type: 'string',
                default: ''
            },
            width: {
                type: 'string',
                default: markmapBlockConfig.defaultWidth
            },
            height: {
                type: 'string',
                default: markmapBlockConfig.defaultHeight
            },
            theme: {
                type: 'string',
                default: markmapBlockConfig.defaultTheme
            },
            toolbar: {
                type: 'boolean',
                default: markmapBlockConfig.defaultToolbar
            },
            zoom: {
                type: 'boolean',
                default: markmapBlockConfig.defaultZoom
            },
            className: {
                type: 'string',
                default: ''
            }
        },
        edit: function(props) {
            var attributes = props.attributes;
            var setAttributes = props.setAttributes;
            var isSelected = props.isSelected;
            
            var content = attributes.content;
            var width = attributes.width;
            var height = attributes.height;
            var theme = attributes.theme;
            var toolbar = attributes.toolbar;
            var zoom = attributes.zoom;
            var className = attributes.className;
            
            var previewRef = useRef(null);
            var [isPreviewMode, setIsPreviewMode] = useState(false);
            
            // Update content
            function onChangeContent(newContent) {
                setAttributes({ content: newContent });
            }
            
            // Update width
            function onChangeWidth(newWidth) {
                setAttributes({ width: newWidth });
            }
            
            // Update height
            function onChangeHeight(newHeight) {
                setAttributes({ height: newHeight });
            }
            
            // Update theme
            function onChangeTheme(newTheme) {
                setAttributes({ theme: newTheme });
            }
            
            // Update toolbar
            function onChangeToolbar(newToolbar) {
                setAttributes({ toolbar: newToolbar });
            }
            
            // Update zoom
            function onChangeZoom(newZoom) {
                setAttributes({ zoom: newZoom });
            }
            
            // Update className
            function onChangeClassName(newClassName) {
                setAttributes({ className: newClassName });
            }
            
            // Toggle preview mode
            function togglePreview() {
                setIsPreviewMode(!isPreviewMode);
            }
            
            // Get theme options
            var themeOptions = Object.keys(markmapBlockConfig.themes).map(function(key) {
                return {
                    value: key,
                    label: markmapBlockConfig.themes[key]
                };
            });
            
            // Render preview
            function renderPreview() {
                if (!content.trim()) {
                    return el('div', {
                        className: 'markmap-block-preview-empty',
                        style: {
                            width: width,
                            height: height,
                            border: '1px dashed #ccc',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#666',
                            fontSize: '14px'
                        }
                    }, __('Add some Markdown content to see your mindmap preview', 'markmap-wp'));
                }
                
                return el('div', {
                    className: 'markmap-block-preview',
                    style: {
                        width: width,
                        height: height,
                        border: '1px solid #ddd',
                        borderRadius: '4px',
                        overflow: 'hidden'
                    },
                    'data-theme': theme,
                    'data-toolbar': toolbar,
                    'data-zoom': zoom
                }, content);
            }
            
            return el(Fragment, {},
                // Inspector Controls
                el(InspectorControls, {},
                    el(PanelBody, {
                        title: __('Mindmap Settings', 'markmap-wp'),
                        initialOpen: true
                    },
                        el(TextControl, {
                            label: __('Width', 'markmap-wp'),
                            value: width,
                            onChange: onChangeWidth,
                            help: __('Set the width of the mindmap (e.g., 100%, 800px)', 'markmap-wp')
                        }),
                        el(TextControl, {
                            label: __('Height', 'markmap-wp'),
                            value: height,
                            onChange: onChangeHeight,
                            help: __('Set the height of the mindmap (e.g., 400px, 50vh)', 'markmap-wp')
                        }),
                        el(SelectControl, {
                            label: __('Theme', 'markmap-wp'),
                            value: theme,
                            options: themeOptions,
                            onChange: onChangeTheme
                        }),
                        el(ToggleControl, {
                            label: __('Show Toolbar', 'markmap-wp'),
                            checked: toolbar,
                            onChange: onChangeToolbar,
                            help: __('Display toolbar with zoom and export options', 'markmap-wp')
                        }),
                        el(ToggleControl, {
                            label: __('Enable Zoom', 'markmap-wp'),
                            checked: zoom,
                            onChange: onChangeZoom,
                            help: __('Allow users to zoom and pan the mindmap', 'markmap-wp')
                        }),
                        el(TextControl, {
                            label: __('CSS Class', 'markmap-wp'),
                            value: className,
                            onChange: onChangeClassName,
                            help: __('Additional CSS class for custom styling', 'markmap-wp')
                        })
                    )
                ),
                
                // Block Content
                el('div', {
                    className: 'markmap-block-editor'
                },
                    // Content Editor
                    el('div', {
                        className: 'markmap-block-content'
                    },
                        el('label', {
                            className: 'markmap-block-label'
                        }, __('Mindmap Content (Markdown):', 'markmap-wp')),
                        el(TextareaControl, {
                            value: content,
                            onChange: onChangeContent,
                            placeholder: __('Enter your Markdown content here...\n\n# Main Topic\n## Subtopic 1\n- Point 1\n- Point 2\n## Subtopic 2\n- Point A\n- Point B', 'markmap-wp'),
                            rows: 10,
                            help: __('Use Markdown syntax to create your mindmap structure', 'markmap-wp')
                        })
                    ),
                    
                    // Preview Toggle
                    el('div', {
                        className: 'markmap-block-actions'
                    },
                        el(Button, {
                            isPrimary: true,
                            onClick: togglePreview
                        }, isPreviewMode ? __('Edit Content', 'markmap-wp') : __('Preview Mindmap', 'markmap-wp'))
                    ),
                    
                    // Preview or Content
                    isPreviewMode ? renderPreview() : null
                )
            );
        },
        save: function(props) {
            // Server-side rendering
            return null;
        }
    });
    
})();
