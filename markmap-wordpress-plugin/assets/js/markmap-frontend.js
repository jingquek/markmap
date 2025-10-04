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
        initializeMarkmap: function($container, config) {
            var self = this;
            var id = $container.attr('id') || 'markmap-' + new Date().getTime();
            $container.attr('id', id);

            var dimensions = self.ensureContainerDimensions($container);
            if (!dimensions) {
                console.error('Could not determine container dimensions for', id);
                self.showError($container, 'Container has invalid dimensions.');
                return;
            }

            try {
                // Using autoloader where available
                if (typeof window.markmap !== 'undefined' && typeof window.markmap.renderAllUnder === 'function') {
                    console.log('Markmap: Using autoloader for container');

                    $container.contents().filter(function() {
                        return this.nodeType === 3 && this.textContent.trim().length > 0;
                    }).remove();

                    window.markmap.renderAllUnder($container[0]);
                } else {
                    console.warn('Autoloader not available, falling back to manual rendering');
                    self.handleFallback($container, config);
                }
            } catch (error) {
                console.warn('Autoloader failed for container, trying fallback:', error);
                self.handleFallback($container, config);
            }
        },

        // Manual fallback entry point with retries
        handleFallback: function($container, config, retries) {
            if (typeof retries === 'undefined') retries = 5;
            var self = this;
            var markdownContent = self.extractMarkdownContent($container);

            if (markdownContent) {
                console.log('Found markdown content, proceeding with manual initialization');
                self.manualInitializeMarkmap($container, config, markdownContent);
            } else if (retries > 0) {
                console.log('No markdown content found, retrying in 200ms...', retries, 'retries left');
                setTimeout(function() {
                    self.handleFallback($container, config, retries - 1);
                }, 200);
            } else {
                self.showError($container, 'No markdown content found for fallback rendering.');
            }
        },

        manualInitializeMarkmap: function($container, config, markdownContent) {
            console.log('Markmap: Attempting manual initialization');

            try {
                if (!markdownContent) {
                    throw new Error('No markdown content provided to manual initialization');
                }

                var normalizedContent = markdownContent
                    .replace(/[\u2013\u2014\u2212]/g, '-')
                    .replace(/[\u2022\u2023\u2043\u2219]/g, '- ')
                    .replace(/[\u2018\u2019\u201A\u2032]/g, "'")
                    .replace(/[\u201C\u201D\u201E\u2033]/g, '"');

                var dimensions = this.ensureContainerDimensions($container);
                if (!dimensions) {
                    throw new Error('Failed to set valid container dimensions');
                }

                var container = $container[0];
                $(container).contents().filter(function() {
                    return this.nodeType === 3 && this.textContent.trim().length > 0;
                }).remove();
                d3.select(container).selectAll('svg').remove();

                var svg = d3.select(container).append('svg')
                    .attr('width', dimensions.width)
                    .attr('height', dimensions.height)
                    .attr('viewBox', '0 0 ' + dimensions.width + ' ' + dimensions.height)
                    .style('width', '100%')
                    .style('height', '100%')
                    .style('display', 'block')
                    .style('max-width', 'none')
                    .style('max-height', 'none');

                var processedContent = normalizedContent
                    .replace(/(#+)/g, '\n$1')
                    .replace(/(\s*-|\s*\*)/g, '\n$1')
                    .trim();

                var lines = processedContent.split('\n');
                var nodes = [];
                var currentHeaderStack = [];

                lines.forEach(function(line, index) {
                    if (!line.trim()) {
                        return;
                    }

                    var originalLine = line;
                    var trimmedLine = line.trim();
                    var depth = 0;

                    if (trimmedLine.startsWith('#')) {
                        var headerMatch = trimmedLine.match(/^(#+)\s*(.*)$/);
                        if (headerMatch) {
                            depth = headerMatch[1].length - 1;
                            trimmedLine = headerMatch[2];
                            currentHeaderStack = currentHeaderStack.slice(0, depth);
                            currentHeaderStack.push(trimmedLine);
                        }
                    } else if (trimmedLine.startsWith('-') || trimmedLine.startsWith('*')) {
                        var listMatch = trimmedLine.match(/^[-*]\s*(.*)$/);
                        if (listMatch) {
                            trimmedLine = listMatch[1];
                            depth = currentHeaderStack.length;
                        }
                    }

                    if (trimmedLine.length > 0) {
                        nodes.push({
                            text: trimmedLine,
                            depth: depth,
                            originalLine: originalLine,
                            index: index
                        });
                    }
                });

                var nodesByDepth = {};
                nodes.forEach(function(node) {
                    if (!nodesByDepth[node.depth]) {
                        nodesByDepth[node.depth] = [];
                    }
                    nodesByDepth[node.depth].push(node);
                });

                var nodePositions = {};
                var centerX = dimensions.width / 2;
                var centerY = dimensions.height / 2;
                var levelSpacing = 100;

                Object.keys(nodesByDepth).sort(function(a, b) {
                    return parseInt(a, 10) - parseInt(b, 10);
                }).forEach(function(depth) {
                    var levelNodes = nodesByDepth[depth];
                    var levelDepth = parseInt(depth, 10);

                    levelNodes.forEach(function(node, nodeArrayIndex) {
                        if (levelDepth === 0) {
                            nodePositions[node.index] = { x: centerX, y: centerY };
                        } else {
                            var parentNodes = [];
                            for (var i = 0; i < nodes.length && i < node.index; i++) {
                                if (nodes[i].depth === levelDepth - 1) {
                                    parentNodes.push(nodes[i]);
                                }
                            }

                            if (parentNodes.length > 0) {
                                var parentNode = parentNodes[parentNodes.length - 1];
                                var parentPos = nodePositions[parentNode.index];

                                if (parentPos) {
                                    var angleStep = (Math.PI * 2) / levelNodes.length;
                                    var angle = nodeArrayIndex * angleStep - Math.PI;
                                    var distance = levelSpacing;
                                    var x = parentPos.x + Math.cos(angle) * distance;
                                    var y = parentPos.y + Math.sin(angle) * distance;

                                    nodePositions[node.index] = { x: x, y: y };
                                }
                            }
                        }
                    });
                });

                nodes.forEach(function(node, nodeArrayIndex) {
                    var pos = nodePositions[node.index];
                    if (!pos) return;

                    if (node.depth > 0) {
                        var parentPos = null;
                        for (var i = nodeArrayIndex - 1; i >= 0; i--) {
                            if (nodes[i].depth === node.depth - 1 && nodePositions[nodes[i].index]) {
                                parentPos = nodePositions[nodes[i].index];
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

                    svg.append('circle')
                        .attr('cx', pos.x)
                        .attr('cy', pos.y)
                        .attr('r', 8)
                        .style('fill', '#1f77b4')
                        .style('stroke', '#fff')
                        .style('stroke-width', '2');

                    svg.append('text')
                        .attr('x', pos.x + 15)
                        .attr('y', pos.y + 4)
                        .style('font-family', 'Arial, sans-serif')
                        .style('font-size', node.depth === 0 ? '16px' : '14px')
                        .style('font-weight', node.depth === 0 ? 'bold' : 'normal')
                        .style('fill', '#333')
                        .text(node.text);
                });

                console.log('Markmap: Created fallback visualization');
                if (container.dataset) {
                    container.dataset.markmapRendered = 'true';
                }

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

            // Calculate width based on parent element to fit content area
            var $parent = $container.parent();
            var availableWidth = window.innerWidth * 0.9; // Default to 90% of viewport width
            if ($parent.length > 0) {
                var parentWidth = $parent.width(); // jQuery .width() excludes padding
                if (parentWidth > 0) {
                    availableWidth = parentWidth;
                }
            }
            console.log('Using available width for container:', availableWidth);
            
            // Calculate optimal dimensions
            var optimalWidth = Math.max(400, availableWidth);
            var optimalHeight = Math.max(300, Math.min(window.innerHeight * 0.6, 800));

            // Set container to use calculated space
            $container.css({
                'width': optimalWidth + 'px',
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

            console.log('Container dimensions validated:', width + 'x' + height, '(viewport:', window.innerWidth + 'x' + window.innerHeight + ')');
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

            // Reuse cached original content if available
            if (container.dataset && container.dataset.markmapOriginal) {
                console.log('Using cached markdown content from data attribute');
                return container.dataset.markmapOriginal;
            }

            // Look for script tag with markdown content
            var scriptTag = $container.find('script[type="text/template"]');
            if (scriptTag.length > 0) {
                console.log('Found script tag with content length:', scriptTag.text().length);
                var content = scriptTag.text();
                container.dataset.markmapOriginal = content;
                if (content.includes('#') || content.includes('- ') || content.includes('* ')) {
                    console.log('Script content appears to be markdown');
                    return content;
                }
                console.log('Script content does not appear to be markdown, checking further...');
            }

            // Look for any script tag
            var allScriptTags = $container.find('script');
            for (var i = 0; i < allScriptTags.length; i++) {
                var script = allScriptTags.eq(i);
                var scriptContent = script.text().trim();
                if (scriptContent && scriptContent.length > 0) {
                    console.log('Found script with content at index', i, 'length:', scriptContent.length);
                    container.dataset.markmapOriginal = scriptContent;
                    return scriptContent;
                }
            }

            // Fallback to raw text content
            var $clonedContainer = $container.clone();
            $clonedContainer.find('script').remove();
            var rawText = $clonedContainer.text().trim();
            if (rawText && rawText.length > 0) {
                console.log('No script tag found, using raw text content as fallback:', rawText.substring(0, 200) + '...');
                container.dataset.markmapOriginal = rawText;
                return rawText;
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
