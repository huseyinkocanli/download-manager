// 🚀 Gelişmiş İndirme Yöneticisi Content Script - V3.0 ULTIMATE
console.log('🚀 Content script yüklendi - V3.0 ULTIMATE:', window.location.href);

// 🎯 Global Variables
let downloadWidget = null;
let isWidgetEnabled = true;
let harvestedLinks = [];
let settings = {};
let notificationQueue = [];

// 🎨 Widget Styles
const WIDGET_STYLES = `
    .download-manager-widget {
        position: fixed;
        top: 20px;
        right: 20px;
        width: 320px;
        background: #ffffff;
        border: 1px solid #e0e0e0;
        border-radius: 12px;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
        z-index: 10000;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        transition: all 0.3s ease;
        backdrop-filter: blur(10px);
    }
    
    .download-manager-widget.dark {
        background: #1e1e1e;
        border-color: #404040;
        color: #ffffff;
    }
    
    .widget-header {
        background: linear-gradient(135deg, #4CAF50, #45a049);
        color: white;
        padding: 12px 16px;
        border-radius: 12px 12px 0 0;
        display: flex;
        justify-content: space-between;
        align-items: center;
        cursor: pointer;
    }
    
    .widget-title {
        font-weight: 600;
        font-size: 14px;
        display: flex;
        align-items: center;
        gap: 8px;
    }
    
    .widget-toggle {
        background: rgba(255, 255, 255, 0.2);
        border: none;
        color: white;
        padding: 6px 8px;
        border-radius: 6px;
        cursor: pointer;
        font-size: 12px;
        transition: all 0.2s ease;
    }
    
    .widget-toggle:hover {
        background: rgba(255, 255, 255, 0.3);
    }
    
    .widget-content {
        max-height: 400px;
        overflow-y: auto;
    }
    
    .active-downloads {
        padding: 16px;
    }
    
    .widget-download-item {
        background: #f8f9fa;
        border: 1px solid #e9ecef;
        border-radius: 8px;
        padding: 12px;
        margin-bottom: 8px;
        transition: all 0.2s ease;
    }
    
    .widget-download-item:hover {
        border-color: #4CAF50;
        box-shadow: 0 2px 8px rgba(76, 175, 80, 0.1);
    }
    
    .download-name {
        font-weight: 500;
        font-size: 13px;
        margin-bottom: 8px;
        word-break: break-word;
        color: #212529;
    }
    
    .download-progress {
        display: flex;
        align-items: center;
        gap: 8px;
    }
    
    .progress-bar {
        flex: 1;
        height: 4px;
        background: #e9ecef;
        border-radius: 2px;
        overflow: hidden;
    }
    
    .progress {
        height: 100%;
        background: linear-gradient(90deg, #4CAF50, #66BB6A);
        transition: width 0.3s ease;
        border-radius: 2px;
    }
    
    .progress-text {
        font-size: 11px;
        font-weight: 600;
        color: #4CAF50;
        min-width: 35px;
        text-align: right;
    }
    
    .widget-actions {
        padding: 12px 16px;
        border-top: 1px solid #e9ecef;
        display: flex;
        gap: 8px;
        justify-content: space-between;
    }
    
    .widget-btn {
        padding: 6px 12px;
        border: 1px solid #4CAF50;
        background: transparent;
        color: #4CAF50;
        border-radius: 6px;
        cursor: pointer;
        font-size: 11px;
        font-weight: 500;
        transition: all 0.2s ease;
    }
    
    .widget-btn:hover {
        background: #4CAF50;
        color: white;
    }
    
    .widget-btn.danger {
        border-color: #f44336;
        color: #f44336;
    }
    
    .widget-btn.danger:hover {
        background: #f44336;
        color: white;
    }
    
    .no-downloads {
        text-align: center;
        padding: 20px;
        color: #6c757d;
        font-size: 13px;
        font-style: italic;
    }
    
    .download-notification {
        position: fixed;
        top: 20px;
        right: 20px;
        background: #4CAF50;
        color: white;
        padding: 12px 16px;
        border-radius: 8px;
        box-shadow: 0 4px 16px rgba(76, 175, 80, 0.3);
        z-index: 10001;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        font-size: 13px;
        font-weight: 500;
        max-width: 300px;
        animation: slideInRight 0.3s ease-out;
    }
    
    .download-notification.error {
        background: #f44336;
        box-shadow: 0 4px 16px rgba(244, 67, 54, 0.3);
    }
    
    .download-notification.warning {
        background: #FF9800;
        box-shadow: 0 4px 16px rgba(255, 152, 0, 0.3);
    }
    
    .notification-content {
        display: flex;
        flex-direction: column;
        gap: 4px;
    }
    
    .notification-title {
        font-weight: 600;
        font-size: 14px;
    }
    
    .notification-message {
        font-size: 12px;
        opacity: 0.9;
    }
    
    .download-dialog {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
        z-index: 10002;
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        backdrop-filter: blur(4px);
    }
    
    .dialog-content {
        background: white;
        border-radius: 12px;
        box-shadow: 0 16px 64px rgba(0, 0, 0, 0.2);
        max-width: 500px;
        width: 90%;
        max-height: 80vh;
        overflow: hidden;
    }
    
    .dialog-header {
        background: linear-gradient(135deg, #4CAF50, #45a049);
        color: white;
        padding: 16px 20px;
        display: flex;
        justify-content: space-between;
        align-items: center;
    }
    
    .dialog-header h3 {
        margin: 0;
        font-size: 16px;
        font-weight: 600;
    }
    
    .close-btn {
        background: rgba(255, 255, 255, 0.2);
        border: none;
        color: white;
        width: 28px;
        height: 28px;
        border-radius: 50%;
        cursor: pointer;
        font-size: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease;
    }
    
    .close-btn:hover {
        background: rgba(255, 255, 255, 0.3);
    }
    
    .dialog-body {
        padding: 20px;
    }
    
    .dialog-body p {
        margin: 0 0 12px 0;
        color: #212529;
        font-size: 14px;
        word-break: break-word;
    }
    
    .dialog-body strong {
        color: #4CAF50;
        font-weight: 600;
    }
    
    .download-options {
        display: flex;
        flex-direction: column;
        gap: 12px;
        margin-top: 16px;
    }
    
    .download-options label {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 13px;
        color: #495057;
        cursor: pointer;
    }
    
    .download-options input[type="text"] {
        width: 100%;
        padding: 8px 12px;
        border: 1px solid #ced4da;
        border-radius: 6px;
        font-size: 13px;
        transition: border-color 0.2s ease;
    }
    
    .download-options input[type="text"]:focus {
        outline: none;
        border-color: #4CAF50;
        box-shadow: 0 0 0 3px rgba(76, 175, 80, 0.1);
    }
    
    .download-options input[type="checkbox"] {
        width: 16px;
        height: 16px;
        cursor: pointer;
    }
    
    .dialog-footer {
        padding: 16px 20px;
        border-top: 1px solid #e9ecef;
        display: flex;
        gap: 8px;
        justify-content: flex-end;
    }
    
    .dialog-btn {
        padding: 8px 16px;
        border: none;
        border-radius: 6px;
        cursor: pointer;
        font-size: 13px;
        font-weight: 500;
        transition: all 0.2s ease;
    }
    
    .dialog-btn.primary {
        background: #4CAF50;
        color: white;
    }
    
    .dialog-btn.primary:hover {
        background: #45a049;
    }
    
    .dialog-btn.secondary {
        background: #6c757d;
        color: white;
    }
    
    .dialog-btn.secondary:hover {
        background: #5a6268;
    }
    
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes fadeOut {
        from {
            opacity: 1;
        }
        to {
            opacity: 0;
        }
    }
    
    .fade-out {
        animation: fadeOut 0.3s ease-out forwards;
    }
    
    /* Dark theme adjustments */
    .download-manager-widget.dark .widget-download-item {
        background: #2d2d2d;
        border-color: #404040;
    }
    
    .download-manager-widget.dark .download-name {
        color: #ffffff;
    }
    
    .download-manager-widget.dark .widget-actions {
        border-color: #404040;
    }
    
    .download-manager-widget.dark .no-downloads {
        color: #b3b3b3;
    }
`;

// 🎯 Initialize Content Script
function initializeDownloadManager() {
    console.log('🚀 İndirme Yöneticisi Content Script başlatıldı');
    
    // Inject styles
    injectStyles();
    
    // Load settings
    loadSettings();
    
    // Create widget if enabled
    if (isWidgetEnabled) {
        createDownloadWidget();
        interceptDownloadLinks();
        setupLinkHarvesting();
    }
    
    // Setup message listeners
    setupMessageListeners();
    
    // Setup keyboard shortcuts
    setupKeyboardShortcuts();
    
    console.log('✅ Content script tamamen başlatıldı');
}

// 🎨 Inject Styles
function injectStyles() {
    const styleElement = document.createElement('style');
    styleElement.textContent = WIDGET_STYLES;
    document.head.appendChild(styleElement);
}

// ⚙️ Load Settings
function loadSettings() {
    chrome.storage.local.get(['advancedSettings'], (result) => {
        if (result.advancedSettings) {
            settings = result.advancedSettings;
            isWidgetEnabled = settings.manager?.showWidgets !== false;
        }
    });
}

// 🔗 Intercept Download Links
function interceptDownloadLinks() {
    // İndirilebilir dosya türleri
    const downloadableExtensions = [
        'pdf', 'zip', 'rar', '7z', 'exe', 'msi', 'dmg', 'pkg',
        'mp4', 'avi', 'mkv', 'mov', 'wmv', 'flv', 'webm', 'm4v',
        'mp3', 'wav', 'flac', 'aac', 'ogg', 'm4a', 'wma',
        'jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg', 'webp', 'ico',
        'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'rtf',
        'apk', 'ipa', 'deb', 'rpm', 'tar', 'gz', 'bz2'
    ];
    
    // Link click listener
    document.addEventListener('click', (e) => {
        const link = e.target.closest('a');
        if (!link || !link.href) return;
        
        try {
            const url = new URL(link.href);
            const pathname = url.pathname.toLowerCase();
            const filename = pathname.split('/').pop();
            const extension = filename.split('.').pop();
            
            // Check if it's a downloadable file
            if (downloadableExtensions.includes(extension)) {
                console.log('📥 İndirilebilir link yakalandı:', filename);
                
                // Prevent default if settings allow
                if (settings.manager?.enabled !== false) {
                    e.preventDefault();
                    showDownloadDialog(link.href, filename);
                }
            }
        } catch (error) {
            console.error('Link işleme hatası:', error);
        }
    });
    
    // Right-click context menu enhancement
    document.addEventListener('contextmenu', (e) => {
        const link = e.target.closest('a');
        if (link && link.href) {
            // Store link for context menu action
            window.lastContextLink = link.href;
        }
    });
}

// 📱 Show Download Dialog
function showDownloadDialog(url, filename) {
    const dialog = document.createElement('div');
    dialog.className = 'download-dialog';
    dialog.innerHTML = `
        <div class="dialog-content">
            <div class="dialog-header">
                <h3>🚀 İndirme Yöneticisi</h3>
                <button class="close-btn">&times;</button>
            </div>
            <div class="dialog-body">
                <p><strong>📄 Dosya:</strong> ${filename}</p>
                <p><strong>🔗 URL:</strong> ${url}</p>
                <div class="download-options">
                    <label>
                        📝 Dosya Adı:
                        <input type="text" id="custom-filename" value="${filename}" placeholder="Dosya adı">
                    </label>
                    <label>
                        <input type="checkbox" id="save-as" ${settings.manager?.saveAs ? 'checked' : ''}> 
                        💾 Farklı Kaydet
                    </label>
                    <label>
                        <input type="checkbox" id="smart-naming" ${settings.automation?.smartNaming !== false ? 'checked' : ''}> 
                        🧠 Akıllı Adlandırma
                    </label>
                </div>
            </div>
            <div class="dialog-footer">
                <button class="dialog-btn primary" id="start-download">🚀 İndir</button>
                <button class="dialog-btn secondary" id="cancel-download">❌ İptal</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(dialog);
    
    // Focus on filename input
    const filenameInput = dialog.querySelector('#custom-filename');
    filenameInput.focus();
    filenameInput.select();
    
    // Event listeners
    const closeDialog = () => {
        dialog.classList.add('fade-out');
        setTimeout(() => {
            if (dialog.parentNode) {
                document.body.removeChild(dialog);
            }
        }, 300);
    };
    
    dialog.querySelector('.close-btn').addEventListener('click', closeDialog);
    dialog.querySelector('#cancel-download').addEventListener('click', closeDialog);
    
    // Click outside to close
    dialog.addEventListener('click', (e) => {
        if (e.target === dialog) {
            closeDialog();
        }
    });
    
    // ESC key to close
    const escHandler = (e) => {
        if (e.key === 'Escape') {
            closeDialog();
            document.removeEventListener('keydown', escHandler);
        }
    };
    document.addEventListener('keydown', escHandler);
    
    // Start download
    dialog.querySelector('#start-download').addEventListener('click', () => {
        const customFilename = dialog.querySelector('#custom-filename').value.trim();
        const saveAs = dialog.querySelector('#save-as').checked;
        const smartNaming = dialog.querySelector('#smart-naming').checked;
        
        chrome.runtime.sendMessage({
            action: 'startDownload',
            url: url,
            filename: customFilename || filename,
            saveAs: saveAs,
            smartNaming: smartNaming
        }, (response) => {
            if (response && response.success) {
                showNotification('✅ İndirme Başlatıldı!', customFilename || filename, 'success');
            } else {
                showNotification('❌ İndirme Başarısız!', response?.error || 'Bilinmeyen hata', 'error');
            }
        });
        
        closeDialog();
    });
    
    // Enter key to start download
    filenameInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            dialog.querySelector('#start-download').click();
        }
    });
}

// 📱 Create Download Widget
function createDownloadWidget() {
    if (downloadWidget || !isWidgetEnabled) return;
    
    downloadWidget = document.createElement('div');
    downloadWidget.className = 'download-manager-widget';
    if (settings.theme === 'dark') {
        downloadWidget.classList.add('dark');
    }
    
    downloadWidget.innerHTML = `
        <div class="widget-header">
            <span class="widget-title">🚀 İndirme Yöneticisi</span>
            <button class="widget-toggle">📥</button>
        </div>
        <div class="widget-content" style="display: none;">
            <div class="active-downloads">
                <div class="no-downloads">📭 Aktif indirme yok</div>
            </div>
            <div class="widget-actions">
                <button class="widget-btn" id="open-manager">📊 Yönetici</button>
                <button class="widget-btn" id="harvest-links">🔗 Linkler</button>
                <button class="widget-btn danger" id="hide-widget">👁️ Gizle</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(downloadWidget);
    
    // Make widget draggable
    makeWidgetDraggable();
    
    // Widget event listeners
    downloadWidget.querySelector('.widget-header').addEventListener('click', () => {
        const content = downloadWidget.querySelector('.widget-content');
        const isVisible = content.style.display !== 'none';
        content.style.display = isVisible ? 'none' : 'block';
        
        if (!isVisible) {
            updateWidget();
        }
    });
    
    downloadWidget.querySelector('#open-manager').addEventListener('click', () => {
        // Open extension popup (not directly possible, but we can send a message)
        chrome.runtime.sendMessage({ action: 'openPopup' });
    });
    
    downloadWidget.querySelector('#harvest-links').addEventListener('click', () => {
        harvestPageLinks();
    });
    
    downloadWidget.querySelector('#hide-widget').addEventListener('click', () => {
        downloadWidget.style.display = 'none';
        chrome.storage.local.set({ showPageWidgets: false });
        
        // Send message to background
        chrome.runtime.sendMessage({
            action: 'updateSettings',
            settings: {
                manager: { ...settings.manager, showWidgets: false }
            }
        });
    });
    
    // Update widget periodically
    setInterval(updateWidget, 3000);
    
    // Initial update
    setTimeout(updateWidget, 1000);
}

// 🎯 Make Widget Draggable
function makeWidgetDraggable() {
    let isDragging = false;
    let currentX;
    let currentY;
    let initialX;
    let initialY;
    let xOffset = 0;
    let yOffset = 0;
    
    const header = downloadWidget.querySelector('.widget-header');
    
    header.addEventListener('mousedown', dragStart);
    document.addEventListener('mousemove', drag);
    document.addEventListener('mouseup', dragEnd);
    
    function dragStart(e) {
        if (e.target.classList.contains('widget-toggle')) return;
        
        initialX = e.clientX - xOffset;
        initialY = e.clientY - yOffset;
        
        if (e.target === header || header.contains(e.target)) {
            isDragging = true;
            downloadWidget.style.cursor = 'grabbing';
        }
    }
    
    function drag(e) {
        if (isDragging) {
            e.preventDefault();
            currentX = e.clientX - initialX;
            currentY = e.clientY - initialY;
            
            xOffset = currentX;
            yOffset = currentY;
            
            // Keep widget within viewport
            const rect = downloadWidget.getBoundingClientRect();
            const maxX = window.innerWidth - rect.width;
            const maxY = window.innerHeight - rect.height;
            
            xOffset = Math.max(0, Math.min(maxX, xOffset));
            yOffset = Math.max(0, Math.min(maxY, yOffset));
            
            downloadWidget.style.transform = `translate(${xOffset}px, ${yOffset}px)`;
        }
    }
    
    function dragEnd() {
        initialX = currentX;
        initialY = currentY;
        isDragging = false;
        downloadWidget.style.cursor = 'default';
    }
}

// 🔄 Update Widget
function updateWidget() {
    if (!downloadWidget || downloadWidget.style.display === 'none') return;
    
    const content = downloadWidget.querySelector('.widget-content');
    if (content.style.display === 'none') return;
    
    chrome.runtime.sendMessage({ action: 'getDownloads' }, (downloads) => {
        if (!downloads) return;
        
        const activeDownloads = downloads.filter(d => d.state === 'in_progress');
        const activeDownloadsContainer = downloadWidget.querySelector('.active-downloads');
        
        if (activeDownloads.length === 0) {
            activeDownloadsContainer.innerHTML = '<div class="no-downloads">📭 Aktif indirme yok</div>';
        } else {
            activeDownloadsContainer.innerHTML = activeDownloads.map(download => {
                const filename = download.filename ? download.filename.split('/').pop() : 'Bilinmeyen dosya';
                const progress = download.totalBytes > 0 ? 
                    Math.round((download.bytesReceived / download.totalBytes) * 100) : 0;
                
                const speed = download.speed ? formatSpeed(download.speed) : '0 KB/s';
                
                return `
                    <div class="widget-download-item">
                        <div class="download-name" title="${download.filename || filename}">${filename}</div>
                        <div class="download-progress">
                            <div class="progress-bar">
                                <div class="progress" style="width: ${progress}%"></div>
                            </div>
                            <span class="progress-text">${progress}%</span>
                        </div>
                        <div style="font-size: 10px; color: #6c757d; margin-top: 4px;">
                            ${formatBytes(download.bytesReceived || 0)} / ${formatBytes(download.totalBytes || 0)} (${speed})
                        </div>
                    </div>
                `;
            }).join('');
        }
        
        // Update widget toggle badge
        const toggle = downloadWidget.querySelector('.widget-toggle');
        if (activeDownloads.length > 0) {
            toggle.textContent = `📥 ${activeDownloads.length}`;
            toggle.style.background = 'rgba(76, 175, 80, 0.3)';
        } else {
            toggle.textContent = '📥';
            toggle.style.background = 'rgba(255, 255, 255, 0.2)';
        }
    });
}

// 🔗 Setup Link Harvesting
function setupLinkHarvesting() {
    // This will be called when user clicks harvest button
}

// 🌾 Harvest Page Links
function harvestPageLinks() {
    console.log('🔗 Sayfa linkleri toplanıyor...');
    
    const links = [];
    const downloadableExtensions = [
        'pdf', 'zip', 'rar', '7z', 'exe', 'msi', 'dmg',
        'mp4', 'avi', 'mkv', 'mp3', 'wav', 'flac',
        'jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg',
        'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx'
    ];
    
    // Find all links
    const allLinks = document.querySelectorAll('a[href]');
    
    allLinks.forEach(link => {
        try {
            const url = new URL(link.href, window.location.href);
            const pathname = url.pathname.toLowerCase();
            const filename = pathname.split('/').pop();
            const extension = filename.split('.').pop();
            
            if (downloadableExtensions.includes(extension)) {
                const category = getFileCategory(extension);
                links.push({
                    url: url.href,
                    filename: filename,
                    category: category,
                    text: link.textContent.trim() || filename,
                    element: link
                });
            }
        } catch (error) {
            // Invalid URL, skip
        }
    });
    
    // Also check for direct file links in images, videos, etc.
    const mediaElements = document.querySelectorAll('img[src], video[src], audio[src]');
    mediaElements.forEach(element => {
        try {
            const url = new URL(element.src, window.location.href);
            const pathname = url.pathname.toLowerCase();
            const filename = pathname.split('/').pop();
            const extension = filename.split('.').pop();
            
            if (downloadableExtensions.includes(extension)) {
                const category = getFileCategory(extension);
                links.push({
                    url: url.href,
                    filename: filename,
                    category: category,
                    text: element.alt || element.title || filename,
                    element: element
                });
            }
        } catch (error) {
            // Invalid URL, skip
        }
    });
    
    harvestedLinks = links;
    
    if (links.length > 0) {
        showHarvestedLinksDialog(links);
        showNotification('🔗 Link Toplama', `${links.length} indirilebilir link bulundu!`, 'success');
    } else {
        showNotification('🔗 Link Toplama', 'Bu sayfada indirilebilir link bulunamadı', 'warning');
    }
}

// 📋 Show Harvested Links Dialog
function showHarvestedLinksDialog(links) {
    const dialog = document.createElement('div');
    dialog.className = 'download-dialog';
    dialog.innerHTML = `
        <div class="dialog-content" style="max-width: 600px;">
            <div class="dialog-header">
                <h3>🔗 Bulunan İndirilebilir Linkler (${links.length})</h3>
                <button class="close-btn">&times;</button>
            </div>
            <div class="dialog-body" style="max-height: 400px; overflow-y: auto;">
                <div style="margin-bottom: 16px;">
                    <button class="dialog-btn primary" id="select-all-links">☑️ Tümünü Seç</button>
                    <button class="dialog-btn secondary" id="select-none-links">☐ Hiçbirini Seçme</button>
                </div>
                <div id="links-list">
                    ${links.map((link, index) => `
                        <div style="display: flex; align-items: center; gap: 8px; padding: 8px; border: 1px solid #e9ecef; border-radius: 6px; margin-bottom: 8px;">
                            <input type="checkbox" id="link-${index}" checked>
                            <div style="flex: 1;">
                                <div style="font-weight: 500; font-size: 13px;">${getCategoryIcon(link.category)} ${link.filename}</div>
                                <div style="font-size: 11px; color: #6c757d; word-break: break-all;">${link.url}</div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
            <div class="dialog-footer">
                <button class="dialog-btn primary" id="download-selected">🚀 Seçilenleri İndir</button>
                <button class="dialog-btn secondary" id="cancel-harvest">❌ İptal</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(dialog);
    
    // Event listeners
    const closeDialog = () => {
        dialog.classList.add('fade-out');
        setTimeout(() => {
            if (dialog.parentNode) {
                document.body.removeChild(dialog);
            }
        }, 300);
    };
    
    dialog.querySelector('.close-btn').addEventListener('click', closeDialog);
    dialog.querySelector('#cancel-harvest').addEventListener('click', closeDialog);
    
    // Select all/none
    dialog.querySelector('#select-all-links').addEventListener('click', () => {
        dialog.querySelectorAll('input[type="checkbox"]').forEach(cb => cb.checked = true);
    });
    
    dialog.querySelector('#select-none-links').addEventListener('click', () => {
        dialog.querySelectorAll('input[type="checkbox"]').forEach(cb => cb.checked = false);
    });
    
    // Download selected
    dialog.querySelector('#download-selected').addEventListener('click', () => {
        const selectedLinks = [];
        dialog.querySelectorAll('input[type="checkbox"]').forEach((cb, index) => {
            if (cb.checked) {
                selectedLinks.push(links[index]);
            }
        });
        
        if (selectedLinks.length === 0) {
            showNotification('⚠️ Uyarı', 'Lütfen en az bir link seçin!', 'warning');
            return;
        }
        
        // Start batch download
        const urls = selectedLinks.map(link => link.url);
        chrome.runtime.sendMessage({
            action: 'batchDownload',
            urls: urls
        }, (response) => {
            if (response && response.success) {
                const { successCount, errorCount } = response.summary;
                showNotification('📦 Toplu İndirme', `${successCount} başarılı, ${errorCount} hatalı`, 'success');
            } else {
                showNotification('❌ Toplu İndirme Hatası', response?.error || 'Bilinmeyen hata', 'error');
            }
        });
        
        closeDialog();
    });
    
    // ESC to close
    const escHandler = (e) => {
        if (e.key === 'Escape') {
            closeDialog();
            document.removeEventListener('keydown', escHandler);
        }
    };
    document.addEventListener('keydown', escHandler);
}

// 📨 Setup Message Listeners
function setupMessageListeners() {
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
        console.log('📨 Content script mesaj aldı:', request.action);
        
        switch (request.action) {
            case 'DOWNLOAD_COMPLETED':
                showNotification('✅ İndirme Tamamlandı', request.data?.filename || 'Dosya indirildi', 'success');
                updateWidget();
                playNotificationSound('success');
                break;
                
            case 'DOWNLOAD_ERROR':
                showNotification('❌ İndirme Hatası', request.data?.error || 'Bilinmeyen hata', 'error');
                updateWidget();
                playNotificationSound('error');
                break;
                
            case 'DOWNLOAD_STARTED':
                showNotification('🚀 İndirme Başlatıldı', request.data?.filename || 'Dosya', 'success');
                updateWidget();
                break;
                
            case 'THEME_CHANGED':
                if (downloadWidget) {
                    downloadWidget.classList.toggle('dark', request.data?.theme === 'dark');
                }
                break;
                
            case 'WIDGET_STATUS_CHANGED':
                isWidgetEnabled = request.data?.enabled !== false;
                if (downloadWidget) {
                    downloadWidget.style.display = isWidgetEnabled ? 'block' : 'none';
                }
                break;
                
            case 'HARVEST_LINKS':
                harvestPageLinks();
                break;
                
            case 'PLAY_SOUND':
                playNotificationSound(request.data?.type || 'default');
                break;
        }
        
        sendResponse({ success: true });
    });
}

// ⌨️ Setup Keyboard Shortcuts
function setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
        // Ctrl+Shift+D: Toggle widget
        if (e.ctrlKey && e.shiftKey && e.key === 'D') {
            e.preventDefault();
            if (downloadWidget) {
                const isVisible = downloadWidget.style.display !== 'none';
                downloadWidget.style.display = isVisible ? 'none' : 'block';
            }
        }
        
        // Ctrl+Shift+H: Harvest links
        if (e.ctrlKey && e.shiftKey && e.key === 'H') {
            e.preventDefault();
            harvestPageLinks();
        }
        
        // Ctrl+Shift+M: Open manager
        if (e.ctrlKey && e.shiftKey && e.key === 'M') {
            e.preventDefault();
            chrome.runtime.sendMessage({ action: 'openPopup' });
        }
    });
}

// 🔔 Show Notification
function showNotification(title, message, type = 'info') {
    // Add to queue to prevent overlap
    notificationQueue.push({ title, message, type });
    
    if (notificationQueue.length === 1) {
        processNotificationQueue();
    }
}

function processNotificationQueue() {
    if (notificationQueue.length === 0) return;
    
    const { title, message, type } = notificationQueue[0];
    
    const notification = document.createElement('div');
    notification.className = `download-notification ${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <div class="notification-title">${title}</div>
            <div class="notification-message">${message}</div>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Auto remove after 4 seconds
    setTimeout(() => {
        notification.classList.add('fade-out');
        setTimeout(() => {
            if (notification.parentNode) {
                document.body.removeChild(notification);
            }
            
            // Process next notification
            notificationQueue.shift();
            if (notificationQueue.length > 0) {
                setTimeout(processNotificationQueue, 500);
            }
        }, 300);
    }, 4000);
    
    // Click to dismiss
    notification.addEventListener('click', () => {
        notification.classList.add('fade-out');
        setTimeout(() => {
            if (notification.parentNode) {
                document.body.removeChild(notification);
            }
            notificationQueue.shift();
            if (notificationQueue.length > 0) {
                setTimeout(processNotificationQueue, 500);
            }
        }, 300);
    });
}

// 🎵 Play Notification Sound
function playNotificationSound(type) {
    if (!settings.notifications?.sounds) return;
    
    // Create audio context for notification sounds
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        // Different frequencies for different notification types
        const frequencies = {
            success: 800,
            error: 400,
            warning: 600,
            info: 500,
            default: 500
        };
        
        oscillator.frequency.setValueAtTime(frequencies[type] || frequencies.default, audioContext.currentTime);
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.3);
    } catch (error) {
        console.log('Ses çalınamadı:', error);
    }
}

// 🎯 Utility Functions
function formatBytes(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

function formatSpeed(kbPerSec) {
    if (kbPerSec >= 1024) {
        return `${(kbPerSec / 1024).toFixed(1)} MB/s`;
    }
    return `${kbPerSec.toFixed(0)} KB/s`;
}

function getFileCategory(extension) {
    const categories = {
        'image': ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg', 'webp', 'ico'],
        'video': ['mp4', 'avi', 'mkv', 'mov', 'wmv', 'flv', 'webm', 'm4v'],
        'audio': ['mp3', 'wav', 'flac', 'aac', 'ogg', 'm4a', 'wma'],
        'document': ['pdf', 'doc', 'docx', 'txt', 'rtf', 'odt', 'xls', 'xlsx', 'ppt', 'pptx'],
        'archive': ['zip', 'rar', '7z', 'tar', 'gz', 'bz2'],
        'software': ['exe', 'msi', 'deb', 'rpm', 'dmg', 'pkg', 'apk']
    };
    
    for (const [category, extensions] of Object.entries(categories)) {
        if (extensions.includes(extension.toLowerCase())) return category;
    }
    return 'other';
}

function getCategoryIcon(category) {
    const icons = {
        'image': '🖼️',
        'video': '🎬',
        'audio': '🎵',
        'document': '📄',
        'archive': '📦',
        'software': '💿',
        'other': '📁'
    };
    return icons[category] || '📁';
}

// 🚀 Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeDownloadManager);
} else {
    initializeDownloadManager();
}

console.log('🎉 Gelişmiş İndirme Yöneticisi Content Script V3.0 ULTIMATE hazır!');