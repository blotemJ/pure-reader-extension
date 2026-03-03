/**
 * 纯净阅读 - 设置页面脚本
 * 
 * 版权所有 (C) 2026 陆小马公众号
 * 开发团队：blotemJ工作室
 * 
 * @author 陆小马公众号 | blotemJ工作室
 * @version 1.0.0
 */

(function() {
    'use strict';

    function init() {
        loadSettings();
        loadHistoryCount();
        bindEvents();
    }

    function loadSettings() {
        chrome.storage.local.get(['readerSettings'], (result) => {
            const settings = result.readerSettings || {
                theme: 'light',
                fontFamily: 'sans',
                fontSize: 18,
                defaultFormat: 'markdown'
            };
            
            document.getElementById('theme').value = settings.theme;
            document.getElementById('fontFamily').value = settings.fontFamily;
            document.getElementById('fontSize').value = settings.fontSize;
            document.getElementById('fontSizeValue').textContent = settings.fontSize + 'px';
            document.getElementById('defaultFormat').value = settings.defaultFormat;
        });
    }

    function loadHistoryCount() {
        chrome.storage.local.get(['articleHistory'], (result) => {
            const history = result.articleHistory || [];
            document.getElementById('historyCount').textContent = `当前已有 ${history.length} 条采集记录`;
        });
    }

    function bindEvents() {
        document.getElementById('fontSize').addEventListener('input', (e) => {
            document.getElementById('fontSizeValue').textContent = e.target.value + 'px';
        });
        
        document.getElementById('btnSave').addEventListener('click', saveSettings);
        
        document.getElementById('btnClearHistory').addEventListener('click', () => {
            if (confirm('确定要清空所有采集历史吗？此操作不可恢复。')) {
                chrome.storage.local.set({ articleHistory: [] }, () => {
                    document.getElementById('historyCount').textContent = '当前已有 0 条采集记录';
                    showToast('采集历史已清空');
                });
            }
        });
    }

    function saveSettings() {
        const settings = {
            theme: document.getElementById('theme').value,
            fontFamily: document.getElementById('fontFamily').value,
            fontSize: parseInt(document.getElementById('fontSize').value),
            defaultFormat: document.getElementById('defaultFormat').value
        };
        
        chrome.storage.local.set({ readerSettings: settings }, () => {
            showToast('设置已保存');
        });
    }

    function showToast(message) {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.classList.add('show');
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, 2000);
    }

    document.addEventListener('DOMContentLoaded', init);
})();
