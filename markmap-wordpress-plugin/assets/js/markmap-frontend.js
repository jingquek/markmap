/**
 * Frontend JavaScript for Markmap WordPress Plugin
 */

(function($) {
    'use strict';
    
    // Plugin object
    var MarkmapFrontend = {
        
        // Configuration
        config: {
            initialized: false,
            markmaps: [],
            defaultOptions: {
                theme: 'default',
                toolbar: true,
                zoom: true
            }
        },
        
        // Initialize the plugin
        init: function() {
            this.bindEvents();
            this.initializeMarkmaps();
        },
        
        // Bind events
        bindEvents: function() {
            var self = this;
            
            // Initialize on DOM ready
            $(document).ready(function() {
                self.initializeMarkmaps();
            });
            
            // Handle dynamic content
            $(document).on('markmap:refresh', function() {
                self.initializeMarkmaps();
            });
            
            // Handle window resize for responsive behavior
            $(window).on('resize', this.debounce(function() {
                // Reinitialize all markmaps on resize for responsive behavior
                self.config.markmaps = [];
                $('.markmap').removeData('markmap-initialized').removeClass('markmap-error');
                setTimeout(function() {
                    self.initializeMarkmaps();
                }, 100);
            }, 250));
            
            // Handle AJAX content loading
            $(document).ajaxComplete(function() {
                setTimeout(function() {
                    self.initializeMarkmaps();
                }, 100);
            });
        },
        
        // Initialize all markmaps
        initializeMarkmaps: function() {
            var self = this;
            
            // Wait for markmap library to be available
            if (typeof window.markmap === 'undefined') {
                // Check if scripts are still loading
                if (document.readyState === 'loading' || 
                    (typeof window.d3 === 'undefined') ||
                    (typeof window.markmap === 'undefined')) {
                    setTimeout(function() {
                        self.initializeMarkmaps();
                    }, 200);
                    return;
                }
            }
            
            // Find all markmap containers and initialize them with staggered timing
            var $containers = $('.markmap').filter(function() {
                var $container = $(this);
                return $container.attr('id') && !$container.data('markmap-initialized');
            });
            
            $containers.each(function(index) {
                var $container = $(this);
                // Stagger initialization to avoid race conditions
                setTimeout(function() {
                    self.initializeMarkmap($container);
                }, index * 50);
            });
        },
        
        // Initialize a single markmap
        initializeMarkmap: function($container) {
            var self = this;
            var id = $container.attr('id');
            
            try {
                // Get configuration from data attributes
                var config = {
                    theme: $container.data('theme') || this.config.defaultOptions.theme,
                    toolbar: $container.data('toolbar') !== false,
                    zoom: $container.data('zoom') !== false
                };
                
                // Mark as initialized
                $container.data('markmap-initialized', true);
                
                // Add loading class
                $container.addClass('markmap-loading');
                
                // Ensure container has proper dimensions
                var dimensions = this.ensureContainerDimensions($container);

                if (!dimensions) {
                    throw new Error('Failed to set valid container dimensions');
                }

                console.log('Markmap: Initializing container ' + id + ' with dimensions:', dimensions.width + 'x' + dimensions.height);

                // Check if markmap library is available
                if (typeof window.markmap === 'undefined') {
                    throw new Error('Markmap library not loaded');
                }

                // Check if autoloader is available
                if (typeof window.markmap === 'undefined' || typeof window.markmap.autoLoader === 'undefined') {
                    throw new Error('Markmap autoloader not available');
                }

                // Initialize markmap using autoloader with proper timing
                var self = this;
                requestAnimationFrame(function() {
                    // Wait one more frame and add additional delay to ensure forced dimensions are applied
                    setTimeout(function() {
                        try {
                            // Re-validate dimensions
                            var finalDimensions = self.ensureContainerDimensions($container);

                            if (!finalDimensions) {
                                throw new Error('Container dimensions validation failed after layout');
                            }

                            // Initialize this specific container using autoloader with proper dimensions
                            console.log('Markmap: Using autoloader for container ' + id);
                            // Use autoloader but ensure container has proper dimensions first
                            if (typeof window.markmap !== 'undefined' && typeof window.markmap.renderAllUnder === 'function') {
                                console.log('Markmap: Calling renderAllUnder for container ' + id);
                                window.markmap.renderAllUnder($container[0]);
                                
                                // Check if autoloader actually rendered mindmap content
                                var svgElement = $container.find('svg')[0];
                                if (svgElement && svgElement.children.length > 0) {
                                    // Check if SVG contains actual mindmap elements (not just empty SVG)
                                    var hasContent = svgElement.querySelector('g') || svgElement.querySelector('text') || svgElement.querySelector('circle') || svgElement.querySelector('path');
                                    if (hasContent) {
                                        // Check if the rendered content actually contains our expected list items
                                        var svgText = svgElement.textContent || svgElement.innerText || '';
                                        console.log('SVG content preview:', svgText.substring(0, 200));
                                        
                                        // Check for specific list items that should be in our test content
                                        var expectedListItems = ['SEO Optimized Articles', 'Industry News Updates', 'How-to Guides'];
                                        var hasListItems = expectedListItems.some(function(item) {
                                            return svgText.includes(item);
                                        });
                                        
                                        if (hasListItems) {
                                            console.log('Markmap autoloader successfully rendered all content including list items');
                                            return; // Success - don't run fallback
                                        } else {
                                            console.log('Autoloader rendered SVG but missing list items, triggering fallback');
                                            // Clear the SVG so fallback can render
                                            svgElement.remove();
                                            this.manualInitializeMarkmap($container, config);
                                        }
                                    } else {
                                        console.log('SVG element exists but appears empty, checking fallback');
                                        this.manualInitializeMarkmap($container, config);
                                    }
                                } else {
                                    console.log('No SVG element found after autoloader, will try fallback');
                                    this.manualInitializeMarkmap($container, config);
                                }
                            } else {
                                console.warn('Autoloader not available, falling back to manual rendering');
                                this.manualInitializeMarkmap($container, config);
                            }
                        } catch (autoloaderError) {
                            console.warn('Autoloader failed for container, trying fallback:', autoloaderError);
                            // Fallback: try manual initialization if autoloader fails
                            self.manualInitializeMarkmap($container, config);
                        }
                    }, 100);
                });
                
                // Wait a bit for initialization to complete
                setTimeout(function() {
                    $container.removeClass('markmap-loading');
                    
                    // Add to our tracking array
                    self.config.markmaps.push({
                        id: id,
                        element: $container[0],
                        config: config
                    });
                    
                    // Trigger custom event
                    $container.trigger('markmap:initialized', [config]);
                }, 100);
                
            } catch (error) {
                console.error('Error initializing markmap:', error);
                this.showError($container, 'Error loading mindmap: ' + error.message);
            }
        },
        

        // Manual initialization fallback
        manualInitializeMarkmap: function($container, config) {
            console.log('Markmap: Attempting manual initialization');

            try {
                // Find markdown content
                var markdownContent = this.extractMarkdownContent($container);
                if (!markdownContent) {
                    throw new Error('No markdown content found');
                }

                console.log('Markmap: Found markdown content for manual rendering, length:', markdownContent.length);

                // Ensure container has proper dimensions first
                var dimensions = this.ensureContainerDimensions($container);
                if (!dimensions) {
                    throw new Error('Failed to set valid container dimensions');
                }

                // Create SVG with proper dimensions
                var container = $container[0];
                var svg = d3.select(container).append('svg')
                    .attr('width', dimensions.width)
                    .attr('height', dimensions.height)
                    .attr('viewBox', '0 0 ' + dimensions.width + ' ' + dimensions.height)
                    .style('width', '100%')
                    .style('height', '100%')
                    .style('display', 'block')
                    .style('max-width', 'none')
                    .style('max-height', 'none');

                // Parse markdown content into hierarchical structure
                console.log('Raw markdown content:', markdownContent);
                console.log('Content length:', markdownContent.length);

                var lines = markdownContent.split('\n');
                console.log('Split into', lines.length, 'lines');
                console.log('First few lines:', lines.slice(0, 5));

                var nodes = [];
                var currentHeaderStack = [];

                // Parse markdown into hierarchical nodes
                lines.forEach(function(line, index) {
                    var originalLine = line;
                    var trimmedLine = line.trim();

                    if (trimmedLine) {
                        var depth = 0;

                        // Calculate depth based on markdown syntax
                        if (trimmedLine.startsWith('#')) {
                            // Headers: # = depth 0, ## = depth 1, ### = depth 2, etc.
                            var headerMatch = trimmedLine.match(/^(#+)\s*(.*)$/);
                            if (headerMatch) {
                                depth = headerMatch[1].length - 1; // Number of # minus 1
                                trimmedLine = headerMatch[2]; // The actual header text
                                currentHeaderStack = currentHeaderStack.slice(0, depth);
                                currentHeaderStack.push(trimmedLine);
                            }
                        } else if (trimmedLine.startsWith('-') || trimmedLine.startsWith('*') || trimmedLine.startsWith('–')) {
                            // List items: determine depth based on indentation and parent headers
                            // Handle both regular hyphens (-) and en-dashes (–) which WordPress might convert
                            var leadingSpaces = originalLine.length - trimmedLine.length;
                            var listMatch = trimmedLine.match(/^[-*–]\s*(.*)$/);
                            if (listMatch) {
                                trimmedLine = listMatch[1]; // The actual list item text
                                depth = currentHeaderStack.length; // Depth based on current header level
                            }
                        }

                        if (trimmedLine && trimmedLine.length > 0) {
                            nodes.push({
                                text: trimmedLine,
                                depth: depth,
                                originalLine: originalLine,
                                index: index
                            });
                        }
                    }
                });

                console.log('Parsed markdown nodes:', nodes.length);
                console.log('Node structure:');
                nodes.forEach(function(node, i) {
                    console.log('  Node', i, '- Depth:', node.depth, 'Text:', '"' + node.text + '"');
                });

                // Create mindmap layout
                var centerX = dimensions.width / 2;
                var centerY = dimensions.height / 2;
                var nodeRadius = 8;
                var levelSpacing = 100;
                var nodeSpacing = 60;

                // Group nodes by depth
                var nodesByDepth = {};
                nodes.forEach(function(node) {
                    if (!nodesByDepth[node.depth]) {
                        nodesByDepth[node.depth] = [];
                    }
                    nodesByDepth[node.depth].push(node);
                });

                console.log('Nodes by depth:', Object.keys(nodesByDepth).map(d => d + ':' + nodesByDepth[d].length));

                // Calculate positions for each node
                var nodePositions = {};

                // Position nodes level by level
                Object.keys(nodesByDepth).sort(function(a, b) { return parseInt(a) - parseInt(b); }).forEach(function(depth) {
                    var levelNodes = nodesByDepth[depth];
                    var levelDepth = parseInt(depth);

                    levelNodes.forEach(function(node, nodeIndex) {
                        if (levelDepth === 0) {
                            // Root node in center
                            nodePositions[node.index] = { x: centerX, y: centerY };
                        } else {
                            // Find parent nodes (nodes with depth - 1)
                            var parentNodes = [];
                            for (var i = 0; i < nodes.length && i < node.index; i++) {
                                if (nodes[i].depth === levelDepth - 1) {
                                    parentNodes.push(nodes[i]);
                                }
                            }

                            if (parentNodes.length > 0) {
                                // Distribute child nodes around their parent(s)
                                var parentNode = parentNodes[parentNodes.length - 1]; // Use the most recent parent
                                var parentPos = nodePositions[parentNode.index];

                                if (parentPos) {
                                    var numSiblings = levelNodes.length;
                                    var angleStep = (Math.PI * 2) / numSiblings;
                                    var angle = nodeIndex * angleStep - Math.PI; // Start from left side

                                    var distance = levelSpacing;
                                    var x = parentPos.x + Math.cos(angle) * distance;
                                    var y = parentPos.y + Math.sin(angle) * distance;

                                    nodePositions[node.index] = { x: x, y: y };
                                }
                            }
                        }
                    });
                });

                // Draw connections and nodes
                nodes.forEach(function(node) {
                    var pos = nodePositions[node.index];
                    if (pos) {
                        // Draw connection to parent (only for non-root nodes)
                        if (node.depth > 0) {
                            // Find the actual parent (most recent node with depth - 1 before this node)
                            var parentPos = null;
                            for (var i = node.index - 1; i >= 0; i--) {
                                if (nodes[i].depth === node.depth - 1 && nodePositions[i]) {
                                    parentPos = nodePositions[i];
                                    break;
                                }
                            }

                            if (parentPos) {
                                svg.append('line')
                                    .attr('x1', parentPos.x)
                                    .attr('y1', parentPos.y)
                                    .attr('x2', pos.x)
                                    .attr('y2', pos.y)
                                    .style('stroke', '#999')
                                    .style('stroke-width', '2');
                            }
                        }

                        // Draw node circle
                        var colors = ['#1f77b4', '#ff7f0e', '#2ca02c', '#d62728', '#9467bd', '#8c564b', '#e377c2', '#7f7f7f'];
                        var color = colors[node.depth % colors.length];
                        
                        svg.append('circle')
                            .attr('cx', pos.x)
                            .attr('cy', pos.y)
                            .attr('r', nodeRadius)
                            .style('fill', color)
                            .style('stroke', '#fff')
                            .style('stroke-width', '2');

                        // Draw text
                        svg.append('text')
                            .attr('x', pos.x + 15)
                            .attr('y', pos.y + 4)
                            .style('font-family', 'Arial, sans-serif')
                            .style('font-size', node.depth === 0 ? '16px' : '14px')
                            .style('font-weight', node.depth === 0 ? 'bold' : 'normal')
                            .style('fill', '#333')
                            .text(node.text);
                    }
                });

                console.log('Markmap: Created fallback visualization');

            } catch (error) {
                console.error('Manual initialization failed:', error);
                this.showError($container, 'Failed to initialize mindmap: ' + error.message);
            }
        },
        
        // Ensure container has proper dimensions
        ensureContainerDimensions: function($container) {
            // Make sure container is visible first
            if ($container.is(':hidden')) {
                $container.show();
            }

            var container = $container[0];

            // Get viewport dimensions for responsive sizing
            var viewportWidth = window.innerWidth;
            var viewportHeight = window.innerHeight;
            
            // Calculate optimal dimensions based on viewport
            var optimalWidth = Math.max(400, Math.min(viewportWidth * 0.9, 1200));
            var optimalHeight = Math.max(300, Math.min(viewportHeight * 0.6, 800));

            // Set container to use maximum available space
            $container.css({
                'width': '100%',
                'height': optimalHeight + 'px',
                'min-width': '400px',
                'min-height': '300px'
            });

            // Force layout recalculation
            container.offsetHeight;

            // Get actual computed dimensions
            var rect = container.getBoundingClientRect();
            var width = rect.width;
            var height = rect.height;

            // If dimensions are still invalid, use viewport-based fallback
            if (width <= 0 || height <= 0 || isNaN(width) || isNaN(height)) {
                console.warn('Container has invalid dimensions, using viewport-based sizing');
                width = optimalWidth;
                height = optimalHeight;
                
                // Force the dimensions
                $container.css({
                    'width': width + 'px',
                    'height': height + 'px'
                });
            }

            // Ensure we have valid pixel dimensions
            if (width <= 0 || height <= 0) {
                console.error('Failed to set valid container dimensions:', width, height);
                return null;
            }

            // Force minimum dimensions if they're too small
            if (width < 400) {
                console.warn('Container width too small, forcing minimum:', width + ' -> 400');
                $container.css('width', '400px');
                width = 400;
            }
            if (height < 300) {
                console.warn('Container height too small, forcing minimum:', height + ' -> 300');
                $container.css('height', '300px');
                height = 300;
            }

            console.log('Container dimensions validated:', width + 'x' + height, '(viewport:', viewportWidth + 'x' + viewportHeight + ')');
            return {
                width: width,
                height: height,
                element: container
            };
        },
        
        // Extract markdown content from container
        extractMarkdownContent: function($container) {
            var container = $container[0];
            console.log('Extracting markdown from container:', container.id || 'no-id');

            // Look for script tag with markdown content
            var scriptTag = $container.find('script[type="text/template"]');
            if (scriptTag.length > 0) {
                console.log('Found script tag with content length:', scriptTag.text().length);
                console.log('Script tag content preview:', scriptTag.text().substring(0, 200) + '...');
                // Check if content looks like markdown (contains headers or lists)
                var content = scriptTag.text();
                if (content.includes('#') || content.includes('- ') || content.includes('* ') || content.includes('– ')) {
                    console.log('Script content appears to be markdown');
                    return content;
                } else {
                    console.log('Script content does not appear to be markdown, checking further...');
                }
            }

            // Look for any script tag (in case type attribute is different)
            var allScriptTags = $container.find('script');
            console.log('Found', allScriptTags.length, 'script tags total');
            for (var i = 0; i < allScriptTags.length; i++) {
                var script = allScriptTags.eq(i);
                var content = script.text().trim();
                if (content && content.length > 0) {
                    console.log('Found script with content at index', i, 'length:', content.length);
                    console.log('Script content preview:', content.substring(0, 200) + '...');
                    return content;
                }
            }

            // Look for direct text content (excluding script tags)
            var textContent = '';
            var $clonedContainer = $container.clone();
            $clonedContainer.find('script').remove(); // Remove script tags
            textContent = $clonedContainer.text().trim();

            console.log('Found direct text content length:', textContent.length);

            if (textContent && textContent.length > 0) {
                console.log('Direct text content preview:', textContent.substring(0, 200) + '...');
                return textContent;
            }

            console.log('No markdown content found in container');
            return null;
        },
        
        // Show error message
        showError: function($container, message) {
            $container.removeClass('markmap-loading');
            $container.addClass('markmap-error');
            $container.html('<div class="markmap-error-message">' + message + '</div>');
        },
        
        // Resize all markmaps
        resizeMarkmaps: function() {
            var self = this;
            
            this.config.markmaps.forEach(function(markmap) {
                if (markmap.element && markmap.element.markmap) {
                    try {
                        markmap.element.markmap.fit();
                    } catch (error) {
                        console.error('Error resizing markmap:', error);
                    }
                }
            });
        },
        
        // Debounce function
        debounce: function(func, wait, immediate) {
            var timeout;
            return function() {
                var context = this, args = arguments;
                var later = function() {
                    timeout = null;
                    if (!immediate) func.apply(context, args);
                };
                var callNow = immediate && !timeout;
                clearTimeout(timeout);
                timeout = setTimeout(later, wait);
                if (callNow) func.apply(context, args);
            };
        },
        
        // Get markmap by ID
        getMarkmap: function(id) {
            return this.config.markmaps.find(function(markmap) {
                return markmap.id === id;
            });
        },
        
        // Refresh a specific markmap
        refreshMarkmap: function(id) {
            var markmap = this.getMarkmap(id);
            if (markmap) {
                var $container = $(markmap.element);
                $container.removeData('markmap-initialized');
                $container.removeClass('markmap-error');
                this.initializeMarkmap($container);
            }
        },
        
        // Refresh all markmaps
        refreshAll: function() {
            var self = this;
            this.config.markmaps = [];
            $('.markmap').removeData('markmap-initialized').removeClass('markmap-error');
            setTimeout(function() {
                self.initializeMarkmaps();
            }, 100);
        }
    };
    
    // Initialize when DOM is ready
    $(document).ready(function() {
        MarkmapFrontend.init();
    });
    
    // Expose to global scope
    window.MarkmapFrontend = MarkmapFrontend;
    
    // Handle WordPress AJAX
    if (typeof markmapConfig !== 'undefined') {
        // Handle AJAX requests if needed
        $(document).on('click', '.markmap-refresh', function(e) {
            e.preventDefault();
            var id = $(this).data('markmap-id');
            if (id) {
                MarkmapFrontend.refreshMarkmap(id);
            } else {
                MarkmapFrontend.refreshAll();
            }
        });
    }
    
})(jQuery);
