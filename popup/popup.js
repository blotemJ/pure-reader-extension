/**
 * 纯净阅读 - 弹出窗口脚本
 * 
 * 版权所有 (C) 2026 陆小马公众号
 * 开发团队：blotemJ工作室
 * 
 * @author 陆小马公众号 | blotemJ工作室
 * @version 1.0.0
 */

(function() {
    'use strict';

    let currentArticle = null;

    function init() {
        loadCurrentPageInfo();
        loadHistory();
        bindEvents();
    }

    function loadCurrentPageInfo() {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs[0]) {
                const tab = tabs[0];
                document.getElementById('pageTitle').textContent = tab.title || '未知页面';
                document.getElementById('pageUrl').textContent = tab.url || '';
                
                chrome.tabs.sendMessage(tab.id, { action: 'extractContent' }, (response) => {
                    if (response && response.success) {
                        currentArticle = response.article;
                    }
                });
            }
        });
    }

    function loadHistory() {
        chrome.storage.local.get(['articleHistory'], (result) => {
            const history = result.articleHistory || [];
            renderHistory(history);
        });
    }

    function renderHistory(history) {
        const container = document.getElementById('historyList');
        
        if (history.length === 0) {
            container.innerHTML = '<div class="history-empty">暂无采集记录</div>';
            return;
        }
        
        container.innerHTML = history.slice(0, 10).map((item, index) => `
            <div class="history-item" data-url="${escapeHtml(item.url)}">
                <div class="history-item-title">${escapeHtml(item.title)}</div>
                <div class="history-item-meta">${escapeHtml(item.source)} · ${formatDate(item.timestamp)}</div>
            </div>
        `).join('');
        
        container.querySelectorAll('.history-item').forEach(item => {
            item.addEventListener('click', () => {
                const url = item.dataset.url;
                if (url) {
                    chrome.tabs.create({ url: url });
                }
            });
        });
    }

    function bindEvents() {
        document.getElementById('btnReaderMode').addEventListener('click', () => {
            chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
                if (tabs[0]) {
                    chrome.tabs.sendMessage(tabs[0].id, { action: 'openReaderMode' });
                    window.close();
                }
            });
        });
        
        document.querySelectorAll('.btn-export').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const format = e.currentTarget.dataset.format;
                exportCurrentPage(format);
            });
        });
        
        document.getElementById('btnClearHistory').addEventListener('click', () => {
            if (confirm('确定要清空所有采集历史吗？')) {
                chrome.storage.local.set({ articleHistory: [] }, () => {
                    renderHistory([]);
                });
            }
        });
        
        document.getElementById('btnSettings').addEventListener('click', () => {
            chrome.runtime.openOptionsPage();
            window.close();
        });
    }

    function exportCurrentPage(format) {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs[0]) {
                chrome.tabs.sendMessage(tabs[0].id, { action: 'extractContent' }, (response) => {
                    if (response && response.success) {
                        chrome.runtime.sendMessage({
                            action: 'exportArticle',
                            format: format,
                            article: response.article
                        });
                    } else {
                        alert('无法提取当前页面内容，请刷新页面后重试');
                    }
                });
            }
        });
    }

    function escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function formatDate(timestamp) {
        if (!timestamp) return '';
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;
        
        if (diff < 60000) {
            return '刚刚';
        } else if (diff < 3600000) {
            return Math.floor(diff / 60000) + '分钟前';
        } else if (diff < 86400000) {
            return Math.floor(diff / 3600000) + '小时前';
        } else if (diff < 604800000) {
            return Math.floor(diff / 86400000) + '天前';
        } else {
            return date.toLocaleDateString('zh-CN');
        }
    }

    document.addEventListener('DOMContentLoaded', init);
})();
