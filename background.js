/**
 * 纯净阅读 - 后台服务脚本
 * 
 * 版权所有 (C) 2026 陆小马公众号
 * 开发团队：blotemJ工作室
 * 
 * 本软件受版权法保护，未经授权不得复制、修改或分发。
 * 
 * @author 陆小马公众号 | blotemJ工作室
 * @version 1.0.0
 */

const TurndownService = (function() {
    function TurndownService(options) {
        this.options = options || {};
        this.rules = {};
        this.addRule('paragraph', {
            filter: 'p',
            replacement: function(content) {
                return '\n\n' + content + '\n\n';
            }
        });
        this.addRule('heading', {
            filter: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'],
            replacement: function(content, node) {
                const level = node.nodeName.charAt(1);
                return '\n\n' + '#'.repeat(parseInt(level)) + ' ' + content + '\n\n';
            }
        });
        this.addRule('bold', {
            filter: ['strong', 'b'],
            replacement: function(content) {
                return '**' + content + '**';
            }
        });
        this.addRule('italic', {
            filter: ['em', 'i'],
            replacement: function(content) {
                return '*' + content + '*';
            }
        });
        this.addRule('link', {
            filter: 'a',
            replacement: function(content, node) {
                const href = node.getAttribute('href') || '';
                return '[' + content + '](' + href + ')';
            }
        });
        this.addRule('image', {
            filter: 'img',
            replacement: function(content, node) {
                const alt = node.getAttribute('alt') || '';
                const src = node.getAttribute('src') || '';
                return '![' + alt + '](' + src + ')';
            }
        });
        this.addRule('list', {
            filter: ['ul', 'ol'],
            replacement: function(content, node) {
                return '\n\n' + content + '\n\n';
            }
        });
        this.addRule('listItem', {
            filter: 'li',
            replacement: function(content, node) {
                const prefix = node.parentNode.nodeName === 'OL' ? '1. ' : '- ';
                return prefix + content.trim() + '\n';
            }
        });
        this.addRule('blockquote', {
            filter: 'blockquote',
            replacement: function(content) {
                return '\n\n' + content.trim().split('\n').map(line => '> ' + line).join('\n') + '\n\n';
            }
        });
        this.addRule('code', {
            filter: 'code',
            replacement: function(content) {
                return '`' + content + '`';
            }
        });
        this.addRule('codeBlock', {
            filter: 'pre',
            replacement: function(content) {
                return '\n\n```\n' + content.trim() + '\n```\n\n';
            }
        });
        this.addRule('hr', {
            filter: 'hr',
            replacement: function() {
                return '\n\n---\n\n';
            }
        });
    }
    
    TurndownService.prototype.addRule = function(name, rule) {
        this.rules[name] = rule;
    };
    
    TurndownService.prototype.turndown = function(html) {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        return this.processNode(doc.body).trim();
    };
    
    TurndownService.prototype.processNode = function(node) {
        let output = '';
        
        if (node.nodeType === Node.TEXT_NODE) {
            return node.textContent;
        }
        
        if (node.nodeType !== Node.ELEMENT_NODE) {
            return '';
        }
        
        for (const child of node.childNodes) {
            output += this.processNode(child);
        }
        
        const rule = this.rules[this.findRule(node)];
        if (rule) {
            return rule.replacement(output.trim(), node);
        }
        
        return output;
    };
    
    TurndownService.prototype.findRule = function(node) {
        for (const [name, rule] of Object.entries(this.rules)) {
            const filter = rule.filter;
            if (typeof filter === 'string' && node.nodeName.toLowerCase() === filter) {
                return name;
            }
            if (Array.isArray(filter) && filter.includes(node.nodeName.toLowerCase())) {
                return name;
            }
        }
        return null;
    };
    
    return TurndownService;
})();

function htmlToMarkdown(html) {
    const turndown = new TurndownService();
    return turndown.turndown(html);
}

function htmlToText(html) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return doc.body.textContent || '';
}

function generateFilename(title, format) {
    const safeTitle = (title || 'article')
        .replace(/[<>:"/\\|?*]/g, '')
        .replace(/\s+/g, '_')
        .substring(0, 100);
    const timestamp = new Date().toISOString().slice(0, 10);
    return `${safeTitle}_${timestamp}.${format}`;
}

function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    
    chrome.downloads.download({
        url: url,
        filename: filename,
        saveAs: true
    }, (downloadId) => {
        if (chrome.runtime.lastError) {
            console.error('Pure Reader: 下载失败', chrome.runtime.lastError);
        }
    });
}

function exportAsMarkdown(article) {
    const markdown = `# ${article.title}\n\n` +
        `> 来源: ${article.source}\n` +
        `> 链接: ${article.url}\n` +
        `> 时间: ${article.timestamp}\n\n` +
        `---\n\n` +
        htmlToMarkdown(article.content || article.textContent);
    
    const filename = generateFilename(article.title, 'md');
    downloadFile(markdown, filename, 'text/markdown;charset=utf-8');
}

function exportAsHtml(article) {
    const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(article.title)}</title>
    <style>
        body {
            max-width: 800px;
            margin: 0 auto;
            padding: 40px 20px;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            line-height: 1.8;
            color: #333;
        }
        h1 { font-size: 28px; margin-bottom: 10px; }
        .meta { color: #888; font-size: 14px; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 1px solid #eee; }
        .meta a { color: #0066cc; }
        img { max-width: 100%; height: auto; }
        pre { background: #f5f5f5; padding: 15px; overflow-x: auto; border-radius: 4px; }
        code { background: #f5f5f5; padding: 2px 6px; border-radius: 3px; }
        blockquote { border-left: 4px solid #ddd; margin: 0; padding-left: 20px; color: #666; }
    </style>
</head>
<body>
    <h1>${escapeHtml(article.title)}</h1>
    <div class="meta">
        <span>来源: <a href="${escapeHtml(article.url)}">${escapeHtml(article.source)}</a></span> | 
        <span>时间: ${article.timestamp}</span>
    </div>
    <article>
        ${article.content || `<p>${escapeHtml(article.textContent).replace(/\n/g, '</p><p>')}</p>`}
    </article>
</body>
</html>`;
    
    const filename = generateFilename(article.title, 'html');
    downloadFile(html, filename, 'text/html;charset=utf-8');
}

function exportAsTxt(article) {
    const text = `${article.title}\n${'='.repeat(article.title.length)}\n\n` +
        `来源: ${article.source}\n` +
        `链接: ${article.url}\n` +
        `时间: ${article.timestamp}\n\n` +
        `${'─'.repeat(50)}\n\n` +
        htmlToText(article.content || article.textContent);
    
    const filename = generateFilename(article.title, 'txt');
    downloadFile(text, filename, 'text/plain;charset=utf-8');
}

function exportAsPdf(article) {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]) {
            chrome.tabs.sendMessage(tabs[0].id, {
                action: 'generatePdf',
                article: article
            });
        }
    });
}

function escapeHtml(text) {
    if (!text) return '';
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    switch (request.action) {
        case 'exportArticle':
            const article = request.article;
            const format = request.format;
            
            switch (format) {
                case 'markdown':
                    exportAsMarkdown(article);
                    break;
                case 'html':
                    exportAsHtml(article);
                    break;
                case 'txt':
                    exportAsTxt(article);
                    break;
                case 'pdf':
                    exportAsPdf(article);
                    break;
            }
            
            sendResponse({ success: true });
            break;
            
        case 'getArticleHistory':
            chrome.storage.local.get(['articleHistory'], (result) => {
                sendResponse({ success: true, history: result.articleHistory || [] });
            });
            return true;
            
        case 'clearHistory':
            chrome.storage.local.set({ articleHistory: [] }, () => {
                sendResponse({ success: true });
            });
            return true;
    }
    return true;
});

chrome.action.onClicked.addListener((tab) => {
    chrome.tabs.sendMessage(tab.id, { action: 'openReaderMode' });
});

console.log('Pure Reader: 后台服务已启动');
