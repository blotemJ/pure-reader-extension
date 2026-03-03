/**
 * 纯净阅读 - 网页文章纯净浏览与采集导出工具
 * 
 * 版权所有 (C) 2026 陆小马公众号
 * 开发团队：blotemJ工作室
 * 
 * 本软件受版权法保护，未经授权不得复制、修改或分发。
 * 
 * @author 陆小马公众号 | blotemJ工作室
 * @version 1.0.0
 */

(function() {
    'use strict';

    let readerOverlay = null;
    let articleData = null;

    function extractArticleContent() {
        try {
            const documentClone = document.cloneNode(true);
            const reader = new Readability(documentClone);
            const article = reader.parse();
            
            if (article) {
                articleData = {
                    title: article.title || document.title || '无标题',
                    content: article.content || '',
                    textContent: article.textContent || '',
                    excerpt: article.excerpt || '',
                    byline: article.byline || '',
                    dir: article.dir || '',
                    url: window.location.href,
                    source: window.location.hostname,
                    timestamp: new Date().toISOString()
                };
                return articleData;
            }
            return null;
        } catch (error) {
            console.error('Pure Reader: 提取文章失败', error);
            return null;
        }
    }

    function getSimpleContent() {
        const title = document.title || '无标题';
        const selection = window.getSelection();
        let content = '';
        
        if (selection && selection.toString().trim()) {
            content = selection.toString();
        } else {
            const article = document.querySelector('article');
            const main = document.querySelector('main');
            const contentDiv = document.querySelector('.content, .article-content, .post-content, .entry-content');
            
            if (article) {
                content = article.innerText;
            } else if (main) {
                content = main.innerText;
            } else if (contentDiv) {
                content = contentDiv.innerText;
            } else {
                content = document.body.innerText;
            }
        }
        
        return {
            title: title,
            content: content,
            textContent: content,
            url: window.location.href,
            source: window.location.hostname,
            timestamp: new Date().toISOString()
        };
    }

    function openReaderMode() {
        if (readerOverlay) {
            readerOverlay.style.display = 'flex';
            return;
        }

        const article = extractArticleContent() || getSimpleContent();
        
        readerOverlay = document.createElement('div');
        readerOverlay.id = 'pure-reader-overlay';
        readerOverlay.innerHTML = `
            <div id="pure-reader-container">
                <div id="pure-reader-header">
                    <h1 id="pure-reader-title">${escapeHtml(article.title)}</h1>
                    <div id="pure-reader-meta">
                        <span class="meta-item">${escapeHtml(article.source)}</span>
                        ${article.byline ? `<span class="meta-item">${escapeHtml(article.byline)}</span>` : ''}
                        <span class="meta-item">${new Date().toLocaleDateString('zh-CN')}</span>
                    </div>
                    <div id="pure-reader-toolbar">
                        <button class="toolbar-btn" id="pr-close" title="关闭阅读模式">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <line x1="18" y1="6" x2="6" y2="18"></line>
                                <line x1="6" y1="6" x2="18" y2="18"></line>
                            </svg>
                        </button>
                        <button class="toolbar-btn" id="pr-font-decrease" title="减小字号">A-</button>
                        <button class="toolbar-btn" id="pr-font-increase" title="增大字号">A+</button>
                        <select id="pr-theme-select" class="toolbar-select" title="切换主题">
                            <option value="light">浅色</option>
                            <option value="sepia">护眼</option>
                            <option value="dark">深色</option>
                        </select>
                        <select id="pr-font-select" class="toolbar-select" title="切换字体">
                            <option value="sans">默认字体</option>
                            <option value="serif">宋体</option>
                            <option value="mono">等宽字体</option>
                        </select>
                    </div>
                </div>
                <div id="pure-reader-content">
                    ${article.content || `<p>${escapeHtml(article.textContent).replace(/\n/g, '</p><p>')}</p>`}
                </div>
                <div id="pure-reader-footer">
                    <button class="export-btn" data-format="markdown">导出 Markdown</button>
                    <button class="export-btn" data-format="pdf">导出 PDF</button>
                    <button class="export-btn" data-format="html">导出 HTML</button>
                    <button class="export-btn" data-format="txt">导出 TXT</button>
                </div>
            </div>
        `;

        document.body.appendChild(readerOverlay);
        
        applyReaderStyles();
        bindReaderEvents();
        loadReaderSettings();
    }

    function closeReaderMode() {
        if (readerOverlay) {
            readerOverlay.style.display = 'none';
        }
    }

    function applyReaderStyles() {
        if (!document.getElementById('pure-reader-styles')) {
            const styles = document.createElement('style');
            styles.id = 'pure-reader-styles';
            styles.textContent = `
                #pure-reader-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    z-index: 2147483647;
                    display: flex;
                    justify-content: center;
                    align-items: flex-start;
                    overflow-y: auto;
                    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
                }
                
                #pure-reader-overlay.theme-light {
                    background: #ffffff;
                    color: #333333;
                }
                
                #pure-reader-overlay.theme-sepia {
                    background: #f4ecd8;
                    color: #5c4b37;
                }
                
                #pure-reader-overlay.theme-dark {
                    background: #1a1a1a;
                    color: #e0e0e0;
                }
                
                #pure-reader-container {
                    width: 100%;
                    max-width: 800px;
                    padding: 40px 20px;
                    min-height: 100vh;
                }
                
                #pure-reader-header {
                    margin-bottom: 30px;
                    padding-bottom: 20px;
                    border-bottom: 1px solid #e0e0e0;
                }
                
                .theme-dark #pure-reader-header {
                    border-bottom-color: #333;
                }
                
                .theme-sepia #pure-reader-header {
                    border-bottom-color: #d4c4a8;
                }
                
                #pure-reader-title {
                    font-size: 28px;
                    font-weight: 700;
                    line-height: 1.4;
                    margin: 0 0 15px 0;
                }
                
                #pure-reader-meta {
                    font-size: 14px;
                    color: #888;
                    margin-bottom: 20px;
                }
                
                .theme-dark #pure-reader-meta {
                    color: #aaa;
                }
                
                .meta-item {
                    margin-right: 15px;
                }
                
                #pure-reader-toolbar {
                    display: flex;
                    gap: 10px;
                    flex-wrap: wrap;
                }
                
                .toolbar-btn {
                    background: #f5f5f5;
                    border: 1px solid #ddd;
                    border-radius: 4px;
                    padding: 8px 12px;
                    cursor: pointer;
                    font-size: 14px;
                    transition: all 0.2s;
                }
                
                .theme-dark .toolbar-btn {
                    background: #333;
                    border-color: #444;
                    color: #e0e0e0;
                }
                
                .theme-sepia .toolbar-btn {
                    background: #e8dcc8;
                    border-color: #d4c4a8;
                }
                
                .toolbar-btn:hover {
                    background: #e0e0e0;
                }
                
                .theme-dark .toolbar-btn:hover {
                    background: #444;
                }
                
                .toolbar-select {
                    background: #f5f5f5;
                    border: 1px solid #ddd;
                    border-radius: 4px;
                    padding: 8px 12px;
                    cursor: pointer;
                    font-size: 14px;
                }
                
                .theme-dark .toolbar-select {
                    background: #333;
                    border-color: #444;
                    color: #e0e0e0;
                }
                
                .theme-sepia .toolbar-select {
                    background: #e8dcc8;
                    border-color: #d4c4a8;
                }
                
                #pure-reader-content {
                    font-size: 18px;
                    line-height: 1.8;
                }
                
                #pure-reader-content.font-sans {
                    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
                }
                
                #pure-reader-content.font-serif {
                    font-family: Georgia, "Times New Roman", "宋体", serif;
                }
                
                #pure-reader-content.font-mono {
                    font-family: "SF Mono", Consolas, "Liberation Mono", Menlo, monospace;
                }
                
                #pure-reader-content p {
                    margin: 0 0 1.5em 0;
                }
                
                #pure-reader-content img {
                    max-width: 100%;
                    height: auto;
                    display: block;
                    margin: 1.5em auto;
                    border-radius: 4px;
                }
                
                #pure-reader-content h1, #pure-reader-content h2, #pure-reader-content h3,
                #pure-reader-content h4, #pure-reader-content h5, #pure-reader-content h6 {
                    margin: 1.5em 0 0.8em;
                    font-weight: 600;
                }
                
                #pure-reader-content pre, #pure-reader-content code {
                    background: #f5f5f5;
                    border-radius: 4px;
                    font-size: 0.9em;
                }
                
                .theme-dark #pure-reader-content pre,
                .theme-dark #pure-reader-content code {
                    background: #2a2a2a;
                }
                
                #pure-reader-content pre {
                    padding: 15px;
                    overflow-x: auto;
                }
                
                #pure-reader-content code {
                    padding: 2px 6px;
                }
                
                #pure-reader-content blockquote {
                    border-left: 4px solid #ddd;
                    margin: 1.5em 0;
                    padding-left: 20px;
                    color: #666;
                }
                
                .theme-dark #pure-reader-content blockquote {
                    border-left-color: #444;
                    color: #aaa;
                }
                
                #pure-reader-content a {
                    color: #0066cc;
                    text-decoration: none;
                }
                
                .theme-dark #pure-reader-content a {
                    color: #66b3ff;
                }
                
                #pure-reader-content a:hover {
                    text-decoration: underline;
                }
                
                #pure-reader-footer {
                    margin-top: 40px;
                    padding-top: 20px;
                    border-top: 1px solid #e0e0e0;
                    display: flex;
                    gap: 10px;
                    flex-wrap: wrap;
                }
                
                .theme-dark #pure-reader-footer {
                    border-top-color: #333;
                }
                
                .theme-sepia #pure-reader-footer {
                    border-top-color: #d4c4a8;
                }
                
                .export-btn {
                    background: #0066cc;
                    color: white;
                    border: none;
                    border-radius: 4px;
                    padding: 10px 20px;
                    cursor: pointer;
                    font-size: 14px;
                    transition: background 0.2s;
                }
                
                .export-btn:hover {
                    background: #0052a3;
                }
            `;
            document.head.appendChild(styles);
        }
    }

    function bindReaderEvents() {
        document.getElementById('pr-close').addEventListener('click', closeReaderMode);
        
        document.getElementById('pr-font-decrease').addEventListener('click', () => {
            changeFontSize(-2);
        });
        
        document.getElementById('pr-font-increase').addEventListener('click', () => {
            changeFontSize(2);
        });
        
        document.getElementById('pr-theme-select').addEventListener('change', (e) => {
            setTheme(e.target.value);
        });
        
        document.getElementById('pr-font-select').addEventListener('change', (e) => {
            setFontFamily(e.target.value);
        });
        
        document.querySelectorAll('.export-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const format = e.target.dataset.format;
                exportArticle(format);
            });
        });
        
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && readerOverlay && readerOverlay.style.display !== 'none') {
                closeReaderMode();
            }
        });
    }

    function loadReaderSettings() {
        chrome.storage.local.get(['readerSettings'], (result) => {
            const settings = result.readerSettings || {
                fontSize: 18,
                theme: 'light',
                fontFamily: 'sans'
            };
            
            const content = document.getElementById('pure-reader-content');
            if (content) {
                content.style.fontSize = settings.fontSize + 'px';
            }
            
            setTheme(settings.theme);
            setFontFamily(settings.fontFamily);
            
            document.getElementById('pr-theme-select').value = settings.theme;
            document.getElementById('pr-font-select').value = settings.fontFamily;
        });
    }

    function saveReaderSettings(key, value) {
        chrome.storage.local.get(['readerSettings'], (result) => {
            const settings = result.readerSettings || {
                fontSize: 18,
                theme: 'light',
                fontFamily: 'sans'
            };
            settings[key] = value;
            chrome.storage.local.set({ readerSettings: settings });
        });
    }

    function changeFontSize(delta) {
        const content = document.getElementById('pure-reader-content');
        if (content) {
            const currentSize = parseInt(window.getComputedStyle(content).fontSize);
            const newSize = Math.max(12, Math.min(32, currentSize + delta));
            content.style.fontSize = newSize + 'px';
            saveReaderSettings('fontSize', newSize);
        }
    }

    function setTheme(theme) {
        if (readerOverlay) {
            readerOverlay.className = `theme-${theme}`;
            saveReaderSettings('theme', theme);
        }
    }

    function setFontFamily(font) {
        const content = document.getElementById('pure-reader-content');
        if (content) {
            content.className = `font-${font}`;
            saveReaderSettings('fontFamily', font);
        }
    }

    function escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function exportArticle(format) {
        const article = articleData || getSimpleContent();
        
        chrome.runtime.sendMessage({
            action: 'exportArticle',
            format: format,
            article: article
        });
    }

    function saveToHistory(article) {
        chrome.storage.local.get(['articleHistory'], (result) => {
            let history = result.articleHistory || [];
            
            history.unshift({
                title: article.title,
                url: article.url,
                source: article.source,
                timestamp: article.timestamp
            });
            
            history = history.slice(0, 100);
            
            chrome.storage.local.set({ articleHistory: history });
        });
    }

    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
        switch (request.action) {
            case 'extractContent':
                const article = extractArticleContent() || getSimpleContent();
                saveToHistory(article);
                sendResponse({ success: true, article: article });
                break;
                
            case 'openReaderMode':
                openReaderMode();
                sendResponse({ success: true });
                break;
                
            case 'closeReaderMode':
                closeReaderMode();
                sendResponse({ success: true });
                break;
                
            case 'getSelection':
                const selection = window.getSelection();
                sendResponse({ 
                    success: true, 
                    selection: selection ? selection.toString() : '' 
                });
                break;
        }
        return true;
    });

    console.log('Pure Reader: 内容脚本已加载');
})();
