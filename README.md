# 纯净阅读 - 浏览器插件

> 版权所有 © 2026 陆小马公众号 | blotemJ工作室

网页文章纯净浏览与采集导出工具，提供沉浸式阅读体验。

## 功能特性

### 纯净阅读模式
- 一键开启沉浸式阅读体验
- 自动提取文章核心内容，去除广告和干扰元素
- 支持自定义阅读样式（字体、字号、背景色）
- 支持浅色/护眼/深色三种主题

### 文章导出
- **Markdown** - 导出为 .md 文件
- **PDF** - 导出为 PDF 文档
- **HTML** - 导出为格式化的 HTML 文件
- **TXT** - 导出为纯文本文件

### 采集历史
- 自动保存采集记录
- 快速访问历史文章

## 安装方法

### Chrome 浏览器

1. 打开 Chrome 浏览器，访问 `chrome://extensions/`
2. 开启右上角的「开发者模式」
3. 点击「加载已解压的扩展程序」
4. 选择 `pure-reader-extension` 文件夹
5. 安装成功后，浏览器工具栏会出现插件图标

### Edge 浏览器

1. 打开 Edge 浏览器，访问 `edge://extensions/`
2. 开启左侧的「开发人员模式」
3. 点击「加载解压缩的扩展」
4. 选择 `pure-reader-extension` 文件夹
5. 安装成功后，浏览器工具栏会出现插件图标

## 使用方法

### 开启阅读模式
1. 打开任意网页文章
2. 点击浏览器工具栏的插件图标
3. 点击「开启阅读模式」按钮
4. 或直接点击插件图标

### 导出文章
1. 在阅读模式下，点击底部导出按钮
2. 或在弹出窗口中点击快速导出按钮
3. 选择需要的格式进行下载

### 自定义设置
1. 点击弹出窗口底部的「设置」
2. 自定义默认主题、字体、字号
3. 设置默认导出格式

## 快捷键

- `Esc` - 退出阅读模式

## 项目结构

```
pure-reader-extension/
├── manifest.json          # 扩展配置文件
├── background.js          # 后台服务脚本
├── content.js             # 内容脚本
├── popup/                 # 弹出窗口
│   ├── popup.html
│   ├── popup.js
│   └── popup.css
├── options/               # 设置页面
│   ├── options.html
│   └── options.js
├── libs/                  # 第三方库
│   ├── Readability.min.js
│   ├── turndown.min.js
│   └── html2pdf.min.js
└── icons/                 # 图标资源
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

## 技术栈

- **Manifest V3** - Chrome 扩展最新规范
- **Readability.js** - Mozilla 开源内容提取库
- **Turndown.js** - HTML 转 Markdown
- **html2pdf.js** - PDF 生成

## 版本历史

### v1.0.0
- 纯净阅读模式
- 多格式导出（Markdown/PDF/HTML/TXT）
- 采集历史记录
- 自定义阅读样式

## 版权信息

- **版权所有** © 2026 陆小马公众号
- **开发团队** blotemJ工作室
- **联系方式** 关注公众号「陆小马」获取更多资讯

本软件受版权法保护，未经授权不得复制、修改或分发。
