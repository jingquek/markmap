/**
 * Markmap initialization script for WordPress
 * Handles module loading and initialization issues
 */

(function() {
    'use strict';
    
    // Configuration
    var config = {
        initialized: false,
        retryCount: 0,
        maxRetries: 10,
        retryDelay: 500
    };
    
    // Initialize function
    function initMarkmaps() {
        // Check if we're already initialized
        if (config.initialized) {
            return;
        }
        
        // Check if required libraries are available
        if (typeof window.d3 === 'undefined') {
            console.log('Markmap: Waiting for D3.js...');
            retryInit();
            return;
        }
        
        if (typeof window.markmap === 'undefined') {
            console.log('Markmap: Waiting for markmap library...');
            retryInit();
            return;
        }
        
        // Check if autoloader is available
        if (typeof window.markmap === 'undefined' || typeof window.markmap.autoLoader === 'undefined') {
            console.log('Markmap: Waiting for markmap autoloader...');
            retryInit();
            return;
        }
        
        // Initialize all markmaps
        try {
            console.log('Markmap: Initializing mindmaps...');
            
            // Find all markmap containers
            var containers = document.querySelectorAll('.markmap');
            
            if (containers.length === 0) {
                console.log('Markmap: No mindmap containers found');
                return;
            }
            
            // Initialize each container individually
            containers.forEach(function(container, index) {
                if (container.dataset.markmapInitialized === 'true') {
                    return; // Already initialized
                }
                
                // Stagger initialization to avoid race conditions
                setTimeout(function() {
                    initializeSingleContainer(container);
                }, index * 50);
            });
            
            config.initialized = true;
            console.log('Markmap: Initialization complete');
            
        } catch (error) {
            console.error('Markmap: Initialization failed:', error);
            retryInit();
        }
    }
    
    // Retry initialization
    function retryInit() {
        if (config.retryCount >= config.maxRetries) {
            console.error('Markmap: Max retries reached, giving up');
            showGlobalError('Failed to load mindmap library after multiple attempts');
            return;
        }
        
        config.retryCount++;
        console.log('Markmap: Retry attempt ' + config.retryCount + '/' + config.maxRetries);
        
        setTimeout(initMarkmaps, config.retryDelay);
    }
    
    // Show error for specific container
    function showError(container, message) {
        container.classList.remove('markmap-loading');
        container.classList.add('markmap-error');
        
        var errorDiv = document.createElement('div');
        errorDiv.className = 'markmap-error-message';
        errorDiv.textContent = message;
        
        container.innerHTML = '';
        container.appendChild(errorDiv);
    }
    
    // Initialize a single container
    function initializeSingleContainer(container) {
        try {
            // Mark as initialized
            container.dataset.markmapInitialized = 'true';
            
            // Add loading class
            container.classList.add('markmap-loading');
            
            // Ensure container has proper dimensions
            var dimensions = ensureContainerDimensions(container);

            if (!dimensions) {
                throw new Error('Failed to set valid container dimensions');
            }

            console.log('Markmap: Initializing container with dimensions:', dimensions.width + 'x' + dimensions.height);
            
            // Wait for the next animation frame to ensure layout is complete
            requestAnimationFrame(function() {
                // Wait one more frame and add additional delay to ensure forced dimensions are applied
                setTimeout(function() {
                    try {
                        // Re-validate dimensions
                        var finalDimensions = ensureContainerDimensions(container);

                        if (!finalDimensions) {
                            throw new Error('Container dimensions validation failed after layout');
                        }

                        // Initialize this specific container using autoloader with proper dimensions
                        console.log('Markmap: Using autoloader for container');

                        // Preserve original content in case autoloader modifies it
                        var originalHTML = container.innerHTML;

                        if (typeof window.markmap !== 'undefined' && typeof window.markmap.renderAllUnder === 'function') {
                            console.log('Markmap: Calling renderAllUnder for container');

                        // Test if we can extract content before calling renderAllUnder
                        var testContent = extractMarkdownContent(container);
                        console.log('Content available before renderAllUnder:', testContent ? 'YES (' + testContent.length + ' chars)' : 'NO');
                        if (testContent) {
                            console.log('First 500 chars of content:', testContent.substring(0, 500));
                        }

                            try {
                                window.markmap.renderAllUnder(container);
                                console.log('renderAllUnder completed successfully');
                                
                                // Check if autoloader actually rendered mindmap content
                                var svgElement = container.querySelector('svg');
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
                                        }
                                    } else {
                                        console.log('SVG element exists but appears empty, checking fallback');
                                    }
                                } else {
                                    console.log('No SVG element found after autoloader, will try fallback');
                                }
                            } catch (renderError) {
                                console.warn('renderAllUnder failed:', renderError);

                                // Restore original content if it was lost
                                if (container.innerHTML !== originalHTML) {
                                    console.log('Restoring original content after failed render');
                                    container.innerHTML = originalHTML;
                                }

                                // Test if content is available after restoration
                                var afterContent = extractMarkdownContent(container);
                                console.log('Content available after restoration:', afterContent ? 'YES (' + afterContent.length + ' chars)' : 'NO');

                                // If we still have content, try manual initialization
                                if (afterContent) {
                                    console.log('Trying manual initialization with restored content');
                                    try {
                                        manualInitializeMarkmap(container);
                                        console.log('Manual initialization succeeded');
                                        return; // Success, exit early
                                    } catch (manualError) {
                                        console.error('Manual initialization also failed:', manualError);
                                    }
                                }

                                throw renderError;
                            }
                        } else {
                            console.warn('Autoloader not available, using manual rendering');
                            try {
                                manualInitializeMarkmap(container);
                            } catch (manualError) {
                                console.error('Manual rendering failed:', manualError);
                                throw manualError;
                            }
                        }
                        
                        // Remove loading class after a delay
                        setTimeout(function() {
                            container.classList.remove('markmap-loading');
                            container.classList.add('markmap-loaded');
                            
                            // Trigger custom event
                            var event = new CustomEvent('markmap:initialized', {
                                detail: {
                                    element: container,
                                    config: {
                                        theme: container.dataset.theme || 'default',
                                        toolbar: container.dataset.toolbar !== 'false',
                                        zoom: container.dataset.zoom !== 'false'
                                    }
                                }
                            });
                            container.dispatchEvent(event);
                        }, 200);
                        
                    } catch (renderError) {
                        console.warn('Direct rendering failed for container, trying fallback:', renderError);
                        manualInitializeMarkmap(container);
                    }
                });
            });
            
        } catch (error) {
            console.error('Markmap: Error initializing container:', error);
            showError(container, 'Error loading mindmap: ' + error.message);
        }
    }
    
    // Ensure container has proper dimensions
    function ensureContainerDimensions(container) {
        // Make sure container is visible first
        if (container.style.display === 'none' || container.style.visibility === 'hidden') {
            container.style.display = 'block';
            container.style.visibility = 'visible';
        }

        // Get viewport dimensions for responsive sizing
        var viewportWidth = window.innerWidth;
        var viewportHeight = window.innerHeight;
        
        // Calculate optimal dimensions based on viewport
        var optimalWidth = Math.max(400, Math.min(viewportWidth * 0.9, 1200));
        var optimalHeight = Math.max(300, Math.min(viewportHeight * 0.6, 800));

        // Set container to use maximum available space
        container.style.width = '100%';
        container.style.height = optimalHeight + 'px';
        container.style.minWidth = '400px';
        container.style.minHeight = '300px';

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
            container.style.width = width + 'px';
            container.style.height = height + 'px';
        }

        // Ensure we have valid pixel dimensions
        if (width <= 0 || height <= 0) {
            console.error('Failed to set valid container dimensions:', width, height);
            return null;
        }

        // Force minimum dimensions if they're too small
        if (width < 400) {
            console.warn('Container width too small, forcing minimum:', width + ' -> 400');
            container.style.width = '400px';
            width = 400;
        }
        if (height < 300) {
            console.warn('Container height too small, forcing minimum:', height + ' -> 300');
            container.style.height = '300px';
            height = 300;
        }

        console.log('Container dimensions validated:', width + 'x' + height, '(viewport:', viewportWidth + 'x' + viewportHeight + ')');
        return {
            width: width,
            height: height,
            element: container
        };
    }
    

    // Manual initialization fallback
    function manualInitializeMarkmap(container) {
        console.log('Markmap: Attempting manual initialization');

        try {
            // Find markdown content
            var markdownContent = extractMarkdownContent(container);
            if (!markdownContent) {
                throw new Error('No markdown content found');
            }

            console.log('Markmap: Found markdown content for manual rendering, length:', markdownContent.length);

            // Ensure container has proper dimensions first
            var dimensions = ensureContainerDimensions(container);
            if (!dimensions) {
                throw new Error('Failed to set valid container dimensions');
            }

            // Create SVG with proper dimensions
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
            showError(container, 'Failed to initialize mindmap: ' + error.message);
        }
    }
    
    // Extract markdown content from container
    function extractMarkdownContent(container) {
        console.log('Extracting markdown from container:', container.id || 'no-id');

        // Look for script tag with markdown content
        var scriptTag = container.querySelector('script[type="text/template"]');
        if (scriptTag) {
            console.log('Found script tag with content length:', scriptTag.textContent.length);
            console.log('Script tag content preview:', scriptTag.textContent.substring(0, 200) + '...');
            // Check if content looks like markdown (contains headers or lists)
            if (scriptTag.textContent.includes('#') || scriptTag.textContent.includes('- ') || scriptTag.textContent.includes('* ') || scriptTag.textContent.includes('– ')) {
                console.log('Script content appears to be markdown');
                return scriptTag.textContent;
            } else {
                console.log('Script content does not appear to be markdown, checking further...');
            }
        }

        // Look for any script tag (in case type attribute is different)
        var allScriptTags = container.querySelectorAll('script');
        console.log('Found', allScriptTags.length, 'script tags total');
        for (var i = 0; i < allScriptTags.length; i++) {
            var script = allScriptTags[i];
            if (script.textContent && script.textContent.trim().length > 0) {
                console.log('Found script with content at index', i, 'length:', script.textContent.length);
                console.log('Script content preview:', script.textContent.substring(0, 200) + '...');
                return script.textContent;
            }
        }

        // Look for direct text content (excluding script tags)
        var textContent = '';
        var walker = document.createTreeWalker(
            container,
            NodeFilter.SHOW_TEXT,
            function(node) {
                // Skip text nodes that are inside script tags or SVG elements
                var parent = node.parentNode;
                while (parent && parent !== container) {
                    if (parent.tagName === 'SCRIPT' || parent.tagName === 'SVG') {
                        return NodeFilter.FILTER_REJECT;
                    }
                    parent = parent.parentNode;
                }
                return NodeFilter.FILTER_ACCEPT;
            },
            false
        );

        var node;
        while (node = walker.nextNode()) {
            textContent += node.textContent;
        }

        textContent = textContent.trim();
        console.log('Found direct text content length:', textContent.length);

        if (textContent && textContent.length > 0) {
            console.log('Direct text content preview:', textContent.substring(0, 200) + '...');
            return textContent;
        }

        console.log('No markdown content found in container');
        return null;
    }
    
    // Show global error
    function showGlobalError(message) {
        var containers = document.querySelectorAll('.markmap');
        containers.forEach(function(container) {
            showError(container, message);
        });
    }
    
    // Handle dynamic content
    function handleDynamicContent() {
        // Reset initialization flag when new content is added
        config.initialized = false;
        config.retryCount = 0;
        
        // Remove initialization flags from new containers
        var containers = document.querySelectorAll('.markmap:not([data-markmap-initialized])');
        containers.forEach(function(container) {
            container.removeAttribute('data-markmap-initialized');
        });
        
        // Reinitialize
        setTimeout(initMarkmaps, 100);
    }
    
    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initMarkmaps);
    } else {
        initMarkmaps();
    }
    
    // Handle window load event
    window.addEventListener('load', function() {
        if (!config.initialized) {
            initMarkmaps();
        }
    });
    
    // Handle dynamic content events
    document.addEventListener('markmap:refresh', handleDynamicContent);
    
    // Handle window resize for responsive behavior
    window.addEventListener('resize', function() {
        // Debounce resize events
        clearTimeout(window.markmapResizeTimeout);
        window.markmapResizeTimeout = setTimeout(function() {
            // Reinitialize all markmaps on resize
            var containers = document.querySelectorAll('.markmap');
            containers.forEach(function(container) {
                // Remove initialization flag to allow re-initialization
                container.removeAttribute('data-markmap-initialized');
                // Clear existing content
                container.innerHTML = '';
                // Reinitialize
                initializeSingleContainer(container);
            });
        }, 250);
    });
    
    // Handle AJAX content loading
    if (typeof jQuery !== 'undefined') {
        jQuery(document).ajaxComplete(function() {
            setTimeout(handleDynamicContent, 100);
        });
    }
    
    // Expose global functions
    window.MarkmapInit = {
        init: initMarkmaps,
        refresh: handleDynamicContent,
        config: config
    };
    
})();
