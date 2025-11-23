/**
 * Erphpdown购买按钮小工具JavaScript
 * 处理多价格选择和购买交互
 */

(function($) {
    'use strict';
    
    // 初始化
    $(document).ready(function() {
        initErphpdownPurchase();
    });
    
    function initErphpdownPurchase() {
        // 多价格选择处理
        handlePriceSelection();
        
        // 购买按钮点击处理
        handlePurchaseClick();
        
        // 下载按钮处理
        handleDownloadClick();
    }
    
    // 处理多价格选择
    function handlePriceSelection() {
        $('.price-option input[type="radio"]').on('change', function() {
            var $option = $(this).closest('.price-option');
            var price = $(this).data('price');
            var name = $(this).data('name');
            var priceIndex = $(this).val();
            
            // 更新购买按钮
            updatePurchaseButton(price, name, priceIndex);
        });
    }
    
    // 更新购买按钮
    function updatePurchaseButton(price, name, priceIndex) {
        var $button = $('.btn-purchase');
        var $priceSpan = $button.find('.btn-price');
        
        // 更新价格显示
        $priceSpan.text('¥' + parseFloat(price).toFixed(2));
        
        // 更新按钮数据属性
        $button.attr('data-price', price);
        $button.attr('data-name', name);
        $button.attr('data-price-index', priceIndex);
    }
    
    // 处理购买按钮点击
    function handlePurchaseClick() {
        $(document).on('click', '.btn-purchase', function(e) {
            e.preventDefault();
            
            var $button = $(this);
            var postId = $button.data('post-id');
            var price = $button.data('price');
            var name = $button.data('name');
            var priceIndex = $button.data('price-index');
            
            // 防止重复点击
            if ($button.hasClass('loading')) {
                return;
            }
            
            // 显示加载状态
            showLoadingState($button);
            
            // 执行购买请求
            processPurchase(postId, price, name, priceIndex, $button);
        });
    }
    
    // 显示加载状态
    function showLoadingState($button) {
        $button.addClass('loading');
        $button.find('.btn-text').text('处理中...');
        $button.prop('disabled', true);
    }
    
    // 隐藏加载状态
    function hideLoadingState($button, originalText) {
        $button.removeClass('loading');
        $button.find('.btn-text').text(originalText);
        $button.prop('disabled', false);
    }
    
    // 处理购买请求
    function processPurchase(postId, price, name, priceIndex, $button) {
        var originalText = $button.find('.btn-text').text();
        
        // 构建请求数据
        var data = {
            action: 'erphpdown_purchase',
            post_id: postId,
            price: price,
            price_name: name,
            price_index: priceIndex,
            nonce: erphpdownPurchase.nonce
        };
        
        $.ajax({
            url: erphpdownPurchase.ajaxUrl,
            type: 'POST',
            data: data,
            success: function(response) {
                hideLoadingState($button, originalText);
                
                if (response.success) {
                    showPurchaseSuccess(response.data);
                    // 刷新页面或更新界面
                    setTimeout(function() {
                        location.reload();
                    }, 2000);
                } else {
                    showPurchaseError(response.data.message || '购买失败，请重试');
                }
            },
            error: function(xhr, status, error) {
                hideLoadingState($button, originalText);
                showPurchaseError('网络错误，请检查网络连接后重试');
                console.error('Purchase error:', error);
            }
        });
    }
    
    // 显示购买成功消息
    function showPurchaseSuccess(data) {
        var message = '<div class="purchase-success">' +
            '<i class="fa fa-check-circle"></i>' +
            '购买成功！正在跳转...' +
            '</div>';
        
        $('.purchase-actions').after(message);
        
        // 3秒后自动移除消息
        setTimeout(function() {
            $('.purchase-success').fadeOut(function() {
                $(this).remove();
            });
        }, 3000);
    }
    
    // 显示购买错误消息
    function showPurchaseError(message) {
        var errorHtml = '<div class="purchase-error">' +
            '<i class="fa fa-exclamation-triangle"></i>' +
            message +
            '</div>';
        
        $('.purchase-actions').after(errorHtml);
        
        // 5秒后自动移除错误消息
        setTimeout(function() {
            $('.purchase-error').fadeOut(function() {
                $(this).remove();
            });
        }, 5000);
    }
    
    // 处理下载按钮点击
    function handleDownloadClick() {
        $(document).on('click', '.btn-download', function(e) {
            var $link = $(this);
            var href = $link.attr('href');
            
            // 记录下载统计（如果需要）
            trackDownload($link);
        });
    }
    
    // 记录下载统计
    function trackDownload($link) {
        var postId = $('body').data('post-id') || $('.erphpdown-purchase-widget').data('post-id');
        
        if (postId) {
            $.ajax({
                url: erphpdownPurchase.ajaxUrl,
                type: 'POST',
                data: {
                    action: 'erphpdown_track_download',
                    post_id: postId,
                    nonce: erphpdownPurchase.nonce
                },
                success: function(response) {
                    console.log('Download tracked');
                }
            });
        }
    }
    
    // 价格格式化
    function formatPrice(price) {
        return parseFloat(price).toFixed(2);
    }
    
    // 货币格式化
    function formatCurrency(amount) {
        return '¥' + formatPrice(amount);
    }
    
    // 验证价格选择
    function validatePriceSelection() {
        var $selectedPrice = $('.price-option input[type="radio"]:checked');
        
        if ($selectedPrice.length === 0) {
            showPurchaseError('请选择一个价格选项');
            return false;
        }
        
        return true;
    }
    
    // 检查用户登录状态
    function checkUserLogin() {
        return $('body').hasClass('logged-in');
    }
    
    // 显示登录提示
    function showLoginPrompt() {
        var message = '<div class="login-prompt">' +
            '<p>请先登录后购买</p>' +
            '<a href="' + erphpdownPurchase.loginUrl + '" class="btn btn-primary">立即登录</a>' +
            '</div>';
        
        $('.purchase-actions').html(message);
    }
    
    // 初始化价格选择
    function initPriceSelection() {
        var $firstOption = $('.price-option:first input[type="radio"]');
        if ($firstOption.length > 0) {
            $firstOption.prop('checked', true).trigger('change');
        }
    }
    
    // 页面加载完成后初始化
    $(window).on('load', function() {
        initPriceSelection();
    });
    
    // 处理AJAX错误
    function handleAjaxError(xhr, status, error) {
        console.error('AJAX Error:', {
            status: status,
            error: error,
            response: xhr.responseText
        });
        
        var errorMessage = '请求失败，请重试';
        
        if (status === 'timeout') {
            errorMessage = '请求超时，请检查网络连接';
        } else if (status === 'error') {
            errorMessage = '网络错误，请重试';
        }
        
        showPurchaseError(errorMessage);
    }
    
    // 全局错误处理
    $(document).ajaxError(function(event, xhr, settings) {
        if (settings.url && settings.url.indexOf('erphpdown_purchase') !== -1) {
            handleAjaxError(xhr, 'error', 'AJAX Error');
        }
    });
    
})(jQuery);
