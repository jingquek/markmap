/**
 * Admin JavaScript for Markmap WordPress Plugin
 */

(function($) {
    'use strict';
    
    // Admin object
    var MarkmapAdmin = {
        
        // Initialize
        init: function() {
            this.bindEvents();
            this.initCodeMirror();
        },
        
        // Bind events
        bindEvents: function() {
            var self = this;
            
            // Theme preview
            $(document).on('change', 'select[name="markmap_default_theme"]', function() {
                self.previewTheme($(this).val());
            });
            
            // Custom CSS syntax highlighting
            if ($('#markmap_custom_css').length) {
                this.initCodeMirror();
            }
            
            // Settings validation
            $('form').on('submit', function(e) {
                if (!self.validateSettings()) {
                    e.preventDefault();
                    return false;
                }
            });
            
            // File upload handler
            $(document).on('click', '.markmap-upload-file', function(e) {
                e.preventDefault();
                self.uploadFile();
            });
            
            // Preview functionality
            $(document).on('click', '.markmap-preview', function(e) {
                e.preventDefault();
                self.showPreview();
            });
        },
        
        // Initialize CodeMirror for CSS editor
        initCodeMirror: function() {
            if (typeof CodeMirror !== 'undefined' && $('#markmap_custom_css').length) {
                var editor = CodeMirror.fromTextArea(document.getElementById('markmap_custom_css'), {
                    mode: 'css',
                    lineNumbers: true,
                    theme: 'default',
                    indentUnit: 2,
                    tabSize: 2,
                    lineWrapping: true
                });
                
                // Store editor reference
                this.cssEditor = editor;
            }
        },
        
        // Preview theme
        previewTheme: function(theme) {
            // Remove existing preview classes
            $('.markmap-preview-container').removeClass('markmap-theme-default markmap-theme-dark markmap-theme-light');
            
            // Add new theme class
            $('.markmap-preview-container').addClass('markmap-theme-' + theme);
        },
        
        // Validate settings
        validateSettings: function() {
            var isValid = true;
            var errors = [];
            
            // Validate width
            var width = $('input[name="markmap_default_width"]').val();
            if (!this.isValidSize(width)) {
                errors.push('Invalid width format. Use px, %, em, or vh units.');
                isValid = false;
            }
            
            // Validate height
            var height = $('input[name="markmap_default_height"]').val();
            if (!this.isValidSize(height)) {
                errors.push('Invalid height format. Use px, %, em, or vh units.');
                isValid = false;
            }
            
            // Show errors
            if (!isValid) {
                this.showErrors(errors);
            }
            
            return isValid;
        },
        
        // Validate size format
        isValidSize: function(size) {
            if (!size) return false;
            
            // Allow px, %, em, vh, vw units
            var validUnits = /^(auto|\d+(\.\d+)?(px|%|em|vh|vw|rem))$/i;
            return validUnits.test(size.trim());
        },
        
        // Show validation errors
        showErrors: function(errors) {
            var errorHtml = '<div class="notice notice-error"><p><strong>Settings Error:</strong></p><ul>';
            errors.forEach(function(error) {
                errorHtml += '<li>' + error + '</li>';
            });
            errorHtml += '</ul></div>';
            
            $('.wrap h1').after(errorHtml);
            
            // Remove errors after 5 seconds
            setTimeout(function() {
                $('.notice-error').fadeOut();
            }, 5000);
        },
        
        // Upload file
        uploadFile: function() {
            var self = this;
            
            // Create file input
            var fileInput = $('<input type="file" accept=".md,.markdown,.txt" style="display:none">');
            $('body').append(fileInput);
            
            fileInput.on('change', function(e) {
                var file = e.target.files[0];
                if (file) {
                    self.uploadFileToServer(file);
                }
            });
            
            fileInput.click();
        },
        
        // Upload file to server
        uploadFileToServer: function(file) {
            var self = this;
            var formData = new FormData();
            formData.append('file', file);
            formData.append('action', 'markmap_upload_file');
            formData.append('nonce', markmapConfig.nonce);
            
            $.ajax({
                url: markmapConfig.ajaxUrl,
                type: 'POST',
                data: formData,
                processData: false,
                contentType: false,
                success: function(response) {
                    if (response.success) {
                        self.showMessage('File uploaded successfully: ' + response.data.filename, 'success');
                    } else {
                        self.showMessage('Upload failed: ' + response.data, 'error');
                    }
                },
                error: function() {
                    self.showMessage('Upload failed: Network error', 'error');
                }
            });
        },
        
        // Show preview
        showPreview: function() {
            var width = $('input[name="markmap_default_width"]').val();
            var height = $('input[name="markmap_default_height"]').val();
            var theme = $('select[name="markmap_default_theme"]').val();
            
            var previewHtml = '<div class="markmap-preview-modal">' +
                '<div class="markmap-preview-content">' +
                '<h3>Preview</h3>' +
                '<div class="markmap-preview-container" style="width: ' + width + '; height: ' + height + ';">' +
                '<div class="markmap markmap-theme-' + theme + '">' +
                '# Sample Mindmap\n' +
                '## Topic 1\n' +
                '- Point 1\n' +
                '- Point 2\n' +
                '## Topic 2\n' +
                '- Point A\n' +
                '- Point B\n' +
                '</div>' +
                '</div>' +
                '<button class="button markmap-close-preview">Close Preview</button>' +
                '</div>' +
                '</div>';
            
            $('body').append(previewHtml);
            
            // Initialize markmap in preview
            setTimeout(function() {
                if (window.MarkmapFrontend) {
                    window.MarkmapFrontend.initializeMarkmaps();
                }
            }, 100);
            
            // Close preview
            $('.markmap-close-preview').on('click', function() {
                $('.markmap-preview-modal').remove();
            });
        },
        
        // Show message
        showMessage: function(message, type) {
            var messageClass = type === 'success' ? 'notice-success' : 'notice-error';
            var messageHtml = '<div class="notice ' + messageClass + ' is-dismissible"><p>' + message + '</p></div>';
            
            $('.wrap h1').after(messageHtml);
            
            // Auto-dismiss after 3 seconds
            setTimeout(function() {
                $('.notice').fadeOut();
            }, 3000);
        }
    };
    
    // Initialize when DOM is ready
    $(document).ready(function() {
        MarkmapAdmin.init();
    });
    
    // Expose to global scope
    window.MarkmapAdmin = MarkmapAdmin;
    
})(jQuery);
