// 🚀 Gelişmiş İndirme Yöneticisi - V3.0 - Tüm Özellikler
console.log('🚀 Background script başlatıldı - V3.0 ULTIMATE');

// 📊 Global Değişkenler
let DOWNLOAD_QUEUE = new Map();
let DOWNLOAD_HISTORY = [];
let SCHEDULED_DOWNLOADS = new Map();
let ACTIVE_DOWNLOADS = new Set();
let PLUGIN_REGISTRY = new Map();
let BLACKLIST_DOMAINS = new Set();
let WHITELIST_DOMAINS = new Set();
let DOWNLOAD_ANALYTICS = {
    totalDownloads: 0,
    totalBytes: 0,
    averageSpeed: 0,
    successRate: 0,
    dailyStats: new Map(),
    hourlyStats: new Map(),
    categoryStats: new Map(),
    speedHistory: []
};

// 🎯 Gelişmiş Ayarlar
let ADVANCED_SETTINGS = {
    theme: 'light',
    notifications: {
        completion: true,
        errors: true,
        speed: false,
        sounds: true,
        email: false,
        webhook: false
    },
    manager: {
        enabled: true,
        showWidgets: true,
        maxConcurrent: 3,
        autoStart: true,
        smartScheduling: true
    },
    advanced: {
        retryCount: 3,
        timeout: 30000,
        bandwidthLimit: 0,
        chunkSize: 1024 * 1024,
        userAgent: 'default',
        enableChunking: true,
        duplicateDetection: true,
        virusScanning: false,
        encryptedStorage: false
    },
    automation: {
        smartNaming: true,
        autoTagging: true,
        smartFoldering: true,
        predictiveAnalytics: true
    },
    security: {
        hashVerification: false,
        privacyMode: false,
        blacklistEnabled: true,
        whitelistEnabled: false
    }
};

// 🎨 Tema Sistemi
const THEMES = {
    light: {
        primary: '#4CAF50',
        secondary: '#2196F3',
        background: '#ffffff',
        text: '#333333'
    },
    dark: {
        primary: '#66BB6A',
        secondary: '#42A5F5',
        background: '#121212',
        text: '#ffffff'
    },
    blue: {
        primary: '#2196F3',
        secondary: '#03DAC6',
        background: '#0D47A1',
        text: '#ffffff'
    }
};

// 🔧 Extension Başlatma
chrome.runtime.onInstalled.addListener(() => {
    console.log('✅ Extension yüklendi - Tüm özellikler aktif');
    initializeExtension();
});

async function initializeExtension() {
    // Ayarları yükle
    await loadSettings();
    
    // Analitik verileri yükle
    await loadAnalytics();
    
    // Blacklist/Whitelist yükle
    await loadSecurityLists();
    
    // Zamanlanmış indirmeleri yükle
    await loadScheduledDownloads();
    
    // Context menu oluştur
    createContextMenus();
    
    // Alarm'ları ayarla
    setupAlarms();
    
    console.log('🎯 Extension tamamen başlatıldı');
}

// 📥 İndirme Takip Sistemi
chrome.downloads.onCreated.addListener(async (downloadItem) => {
    console.log('📥 Yeni indirme oluşturuldu:', downloadItem.filename);
    
    // Duplicate detection
    if (ADVANCED_SETTINGS.advanced.duplicateDetection) {
        const isDupe = await checkDuplicate(downloadItem.url, downloadItem.filename);
        if (isDupe) {
            console.log('🔄 Duplicate indirme tespit edildi:', downloadItem.filename);
            chrome.downloads.cancel(downloadItem.id);
            showNotification('⚠️ Duplicate İndirme', 'Bu dosya zaten indirilmiş');
            return;
        }
    }
    
    // Security check
    if (!isUrlAllowed(downloadItem.url)) {
        console.log('🚫 Yasaklı domain:', downloadItem.url);
        chrome.downloads.cancel(downloadItem.id);
        showNotification('🚫 Yasaklı İndirme', 'Bu domain yasaklı listede');
        return;
    }
    
    // Smart naming
    let smartFilename = downloadItem.filename;
    if (ADVANCED_SETTINGS.automation.smartNaming) {
        smartFilename = await generateSmartFilename(downloadItem.url, downloadItem.filename);
    }
    
    // Smart foldering
    let smartPath = smartFilename;
    if (ADVANCED_SETTINGS.automation.smartFoldering) {
        smartPath = getSmartPath(smartFilename, getFileCategory(smartFilename));
    }
    
    const enhancedDownload = {
        ...downloadItem,
        filename: smartPath,
        originalFilename: downloadItem.filename,
        startTime: Date.now(),
        category: getFileCategory(smartFilename),
        priority: 'normal',
        tags: [],
        metadata: {},
        hash: null,
        isCustomDownload: false,
        chunkCount: 1,
        speedHistory: [],
        retryCount: 0
    };
    
    // Auto tagging
    if (ADVANCED_SETTINGS.automation.autoTagging) {
        enhancedDownload.tags = await generateAutoTags(downloadItem.url, smartFilename);
    }
    
    DOWNLOAD_QUEUE.set(downloadItem.id, enhancedDownload);
    ACTIVE_DOWNLOADS.add(downloadItem.id);
    
    // Analytics güncelle
    updateAnalytics('created', enhancedDownload);
    
    // Badge güncelle
    updateBadge();
    
    // Content script'lere bildir
    notifyContentScript('DOWNLOAD_STARTED', enhancedDownload);
});

// 🔄 İndirme Değişiklik Takibi
chrome.downloads.onChanged.addListener(async (delta) => {
    console.log('🔄 İndirme değişti:', delta.id);
    
    const downloadItem = DOWNLOAD_QUEUE.get(delta.id);
    if (!downloadItem) return;
    
    let hasChanged = false;
    
    // State değişiklikleri
    if (delta.state) {
        downloadItem.state = delta.state.current;
        hasChanged = true;
        
        if (delta.state.current === 'complete') {
            await handleDownloadComplete(downloadItem);
        } else if (delta.state.current === 'interrupted') {
            await handleDownloadError(downloadItem, delta.error?.current);
        }
    }
    
    // Progress güncellemeleri
    if (delta.bytesReceived) {
        downloadItem.bytesReceived = delta.bytesReceived.current || 0;
        downloadItem.progress = downloadItem.totalBytes > 0 ? 
            Math.round((downloadItem.bytesReceived / downloadItem.totalBytes) * 100) : 0;
        hasChanged = true;
    }
    
    if (delta.totalBytes) {
        downloadItem.totalBytes = delta.totalBytes.current || 0;
        hasChanged = true;
    }
    
    // Hız hesaplama
    if (hasChanged) {
        const timeDiff = (Date.now() - downloadItem.startTime) / 1000;
        const currentSpeed = timeDiff > 0 ? (downloadItem.bytesReceived / timeDiff) : 0;
        downloadItem.speed = currentSpeed;
        
        // Hız geçmişi
        downloadItem.speedHistory.push({
            timestamp: Date.now(),
            speed: currentSpeed,
            bytes: downloadItem.bytesReceived
        });
        
        // Son 10 kayıt tut
        if (downloadItem.speedHistory.length > 10) {
            downloadItem.speedHistory.shift();
        }
        
        DOWNLOAD_QUEUE.set(delta.id, downloadItem);
        
        // Analytics güncelle
        updateAnalytics('progress', downloadItem);
        
        // Content script'lere bildir
        notifyContentScript('DOWNLOAD_PROGRESS', downloadItem);
        
        updateBadge();
    }
});

// 📨 Gelişmiş Mesaj Dinleyici
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    console.log('📨 Mesaj alındı:', request.action);
    
    const { action } = request;
    
    switch (action) {
        // Temel işlemler
        case 'getDownloads':
            handleGetDownloads(sendResponse);
            return true;
        case 'startDownload':
            handleStartDownload(request, sendResponse);
            return true;
        case 'removeDownloaded':
            handleRemoveDownloaded(sendResponse);
            return true;
        case 'pause':
            handlePauseDownload(request, sendResponse);
            break;
        case 'resume':
            handleResumeDownload(request, sendResponse);
            break;
        case 'cancel':
            handleCancelDownload(request, sendResponse);
            break;
        case 'retry':
            handleRetryDownload(request.downloadId, sendResponse);
            return true;
        case 'show':
            chrome.downloads.show(request.downloadId);
            sendResponse({ success: true });
            break;
        case 'setPriority':
            handleSetPriority(request.downloadId, request.priority, sendResponse);
            break;
        case 'getCategories':
            handleGetCategories(sendResponse);
            break;
            
        // Ayarlar
        case 'updateSettings':
            handleUpdateSettings(request, sendResponse);
            return true;
        case 'getSettings':
            handleGetSettings(sendResponse);
            return true;
        case 'updateTheme':
            handleUpdateTheme(request, sendResponse);
            break;
            
        // Toplu işlemler
        case 'batchDownload':
            handleBatchDownload(request, sendResponse);
            return true;
        case 'scheduleDownload':
            handleScheduleDownload(request, sendResponse);
            break;
        case 'getScheduledDownloads':
            handleGetScheduledDownloads(sendResponse);
            break;
        case 'cancelScheduledDownload':
            handleCancelScheduledDownload(request, sendResponse);
            break;
            
        // Analytics
        case 'getAnalytics':
            handleGetAnalytics(sendResponse);
            break;
        case 'exportData':
            handleExportData(request, sendResponse);
            return true;
        case 'importData':
            handleImportData(request, sendResponse);
            return true;
            
        // Güvenlik
        case 'addToBlacklist':
            handleAddToBlacklist(request, sendResponse);
            break;
        case 'removeFromBlacklist':
            handleRemoveFromBlacklist(request, sendResponse);
            break;
        case 'getBlacklist':
            handleGetBlacklist(sendResponse);
            break;
        case 'addToWhitelist':
            handleAddToWhitelist(request, sendResponse);
            break;
        case 'removeFromWhitelist':
            handleRemoveFromWhitelist(request, sendResponse);
            break;
        case 'getWhitelist':
            handleGetWhitelist(sendResponse);
            break;
            
        // Gelişmiş özellikler
        case 'harvestLinks':
            handleHarvestLinks(request, sendResponse);
            return true;
        case 'generateQR':
            handleGenerateQR(request, sendResponse);
            break;
        case 'scanForVirus':
            handleVirusScan(request, sendResponse);
            return true;
        case 'verifyHash':
            handleHashVerification(request, sendResponse);
            return true;
        case 'getPreview':
            handleGetPreview(request, sendResponse);
            return true;
        case 'addTags':
            handleAddTags(request, sendResponse);
            break;
        case 'removeTags':
            handleRemoveTags(request, sendResponse);
            break;
        case 'searchDownloads':
            handleSearchDownloads(request, sendResponse);
            break;
            
        // Plugin sistemi
        case 'registerPlugin':
            handleRegisterPlugin(request, sendResponse);
            break;
        case 'unregisterPlugin':
            handleUnregisterPlugin(request, sendResponse);
            break;
        case 'getPlugins':
            handleGetPlugins(sendResponse);
            break;
            
        // Webhook & API
        case 'sendWebhook':
            handleSendWebhook(request, sendResponse);
            return true;
        case 'sendEmail':
            handleSendEmail(request, sendResponse);
            return true;
            
        default:
            console.log('❓ Bilinmeyen action:', action);
            sendResponse({ success: false, error: 'Bilinmeyen action' });
    }
});

// 📊 İndirme Listesi (Gelişmiş)
async function handleGetDownloads(sendResponse) {
    try {
        console.log('📊 İndirme listesi istendi');
        
        const [inProgress, completed, interrupted] = await Promise.all([
            new Promise(resolve => chrome.downloads.search({ state: 'in_progress' }, resolve)),
            new Promise(resolve => chrome.downloads.search({ state: 'complete', limit: 100 }, resolve)),
            new Promise(resolve => chrome.downloads.search({ state: 'interrupted' }, resolve))
        ]);
        
        const allDownloads = [...inProgress, ...completed, ...interrupted];
        
        // Queue ile birleştir ve gelişmiş bilgiler ekle
        const enhancedDownloads = allDownloads.map(download => {
            const queueItem = DOWNLOAD_QUEUE.get(download.id);
            return {
                ...download,
                category: queueItem?.category || getFileCategory(download.filename),
                startTime: queueItem?.startTime || Date.now(),
                tags: queueItem?.tags || [],
                metadata: queueItem?.metadata || {},
                speedHistory: queueItem?.speedHistory || [],
                hash: queueItem?.hash || null,
                preview: queueItem?.preview || null,
                isCustomDownload: queueItem?.isCustomDownload || false
            };
        });
        
        console.log('📋 Bulunan indirmeler:', enhancedDownloads.length);
        sendResponse(enhancedDownloads);
        
    } catch (error) {
        console.error('❌ İndirme listesi alınırken hata:', error);
        sendResponse([]);
    }
}

// 🚀 Gelişmiş İndirme Başlatma
async function handleStartDownload(request, sendResponse) {
    try {
        console.log('🚀 İndirme başlatılıyor:', request.url);
        
        // URL güvenlik kontrolü
        if (!isUrlAllowed(request.url)) {
            sendResponse({ success: false, error: 'Bu domain yasaklı listede' });
            return;
        }
        
        // Duplicate kontrolü
        if (ADVANCED_SETTINGS.advanced.duplicateDetection) {
            const isDupe = await checkDuplicate(request.url, request.filename);
            if (isDupe) {
                sendResponse({ success: false, error: 'Bu dosya zaten indirilmiş' });
                return;
            }
        }
        
        // Smart filename
        let filename = request.filename;
        if (ADVANCED_SETTINGS.automation.smartNaming) {
            filename = await generateSmartFilename(request.url, request.filename);
        }
        
        // Smart path
        if (ADVANCED_SETTINGS.automation.smartFoldering) {
            filename = getSmartPath(filename, getFileCategory(filename));
        }
        
        const downloadOptions = {
            url: request.url,
            filename: filename,
            saveAs: request.saveAs || false
        };
        
        // Custom User Agent
        if (ADVANCED_SETTINGS.advanced.userAgent !== 'default') {
            // Chrome API doesn't support custom user agent directly
            // This would need to be handled in content script
        }
        
        const downloadId = await new Promise((resolve, reject) => {
            chrome.downloads.download(downloadOptions, (id) => {
                if (chrome.runtime.lastError) {
                    reject(new Error(chrome.runtime.lastError.message));
                } else {
                    resolve(id);
                }
            });
        });
        
        console.log('✅ İndirme başlatıldı, ID:', downloadId);
        
        // Analytics güncelle
        DOWNLOAD_ANALYTICS.totalDownloads++;
        
        sendResponse({ success: true, downloadId });
        
    } catch (error) {
        console.error('❌ İndirme başlatma hatası:', error);
        sendResponse({ success: false, error: error.message });
    }
}

// 🎯 Yardımcı Fonksiyonlar
function getFileCategory(filename) {
    if (!filename) return 'other';
    
    const ext = filename.split('.').pop()?.toLowerCase() || '';
    const categories = {
        'image': ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg', 'webp', 'ico', 'tiff'],
        'video': ['mp4', 'avi', 'mkv', 'mov', 'wmv', 'flv', 'webm', 'm4v', '3gp'],
        'audio': ['mp3', 'wav', 'flac', 'aac', 'ogg', 'm4a', 'wma', 'opus'],
        'document': ['pdf', 'doc', 'docx', 'txt', 'rtf', 'odt', 'xls', 'xlsx', 'ppt', 'pptx'],
        'archive': ['zip', 'rar', '7z', 'tar', 'gz', 'bz2', 'xz', 'cab'],
        'software': ['exe', 'msi', 'deb', 'rpm', 'dmg', 'pkg', 'app', 'apk'],
        'code': ['js', 'html', 'css', 'php', 'py', 'java', 'cpp', 'c', 'h'],
        'ebook': ['epub', 'mobi', 'azw', 'azw3', 'fb2']
    };
    
    for (const [category, extensions] of Object.entries(categories)) {
        if (extensions.includes(ext)) return category;
    }
    return 'other';
}

// 📂 Smart Foldering
function getSmartPath(filename, category) {
    const basePath = '';
    const categoryPaths = {
        'image': 'Images/',
        'video': 'Videos/',
        'audio': 'Music/',
        'document': 'Documents/',
        'archive': 'Archives/',
        'software': 'Software/',
        'code': 'Code/',
        'ebook': 'Books/',
        'other': 'Others/'
    };
    
    const categoryPath = categoryPaths[category] || 'Others/';
    return basePath + categoryPath + filename;
}

// 🧠 Smart Filename Generation
async function generateSmartFilename(url, originalFilename) {
    try {
        // URL'den daha iyi bir isim çıkarmaya çalış
        const urlParts = new URL(url);
        const pathParts = urlParts.pathname.split('/').filter(part => part);
        
        if (pathParts.length > 0) {
            const lastPart = pathParts[pathParts.length - 1];
            if (lastPart && lastPart.includes('.')) {
                return decodeURIComponent(lastPart);
            }
        }
        
        // Tarih ve saat ekle
        const now = new Date();
        const timestamp = now.toISOString().slice(0, 19).replace(/:/g, '-');
        
        if (originalFilename && originalFilename !== 'download') {
            return `${timestamp}_${originalFilename}`;
        }
        
        // Domain adını kullan
        const domain = urlParts.hostname.replace('www.', '');
        const ext = getFileExtensionFromUrl(url) || 'bin';
        
        return `${timestamp}_${domain}_download.${ext}`;
        
    } catch (error) {
        console.error('Smart filename generation error:', error);
        return originalFilename || 'download';
    }
}

function getFileExtensionFromUrl(url) {
    try {
        const pathname = new URL(url).pathname;
        const parts = pathname.split('.');
        if (parts.length > 1) {
            return parts[parts.length - 1].toLowerCase();
        }
    } catch (error) {
        console.error('Extension extraction error:', error);
    }
    return null;
}

// 🏷️ Auto Tagging
async function generateAutoTags(url, filename) {
    const tags = [];
    
    try {
        const urlObj = new URL(url);
        const domain = urlObj.hostname.replace('www.', '');
        
        // Domain tag
        tags.push(domain);
        
        // Category tag
        const category = getFileCategory(filename);
        tags.push(category);
        
        // Size tag (will be added later when size is known)
        
        // Date tag
        const today = new Date().toISOString().slice(0, 10);
        tags.push(today);
        
        // Special domain tags
        if (domain.includes('github')) tags.push('code', 'repository');
        if (domain.includes('youtube')) tags.push('video', 'entertainment');
        if (domain.includes('spotify')) tags.push('music', 'streaming');
        if (domain.includes('netflix')) tags.push('video', 'streaming');
        
    } catch (error) {
        console.error('Auto tagging error:', error);
    }
    
    return tags;
}

// 🔍 Duplicate Detection
async function checkDuplicate(url, filename) {
    // URL bazlı kontrol
    const existingByUrl = Array.from(DOWNLOAD_QUEUE.values()).find(item => item.url === url);
    if (existingByUrl) return true;
    
    // Filename bazlı kontrol
    if (filename) {
        const existingByFilename = Array.from(DOWNLOAD_QUEUE.values()).find(item => 
            item.filename === filename || item.originalFilename === filename
        );
        if (existingByFilename) return true;
    }
    
    // History'de kontrol
    const historyDuplicate = DOWNLOAD_HISTORY.find(item => 
        item.url === url || item.filename === filename
    );
    if (historyDuplicate) return true;
    
    return false;
}

// 🛡️ Security Functions
function isUrlAllowed(url) {
    try {
        const urlObj = new URL(url);
        const domain = urlObj.hostname;
        
        // Whitelist kontrolü (eğer aktifse)
        if (ADVANCED_SETTINGS.security.whitelistEnabled && WHITELIST_DOMAINS.size > 0) {
            return WHITELIST_DOMAINS.has(domain);
        }
        
        // Blacklist kontrolü
        if (ADVANCED_SETTINGS.security.blacklistEnabled) {
            return !BLACKLIST_DOMAINS.has(domain);
        }
        
        return true;
    } catch (error) {
        console.error('URL validation error:', error);
        return false;
    }
}

// 📊 Analytics Update
function updateAnalytics(event, downloadItem) {
    const now = new Date();
    const today = now.toISOString().slice(0, 10);
    const hour = now.getHours();
    
    // Daily stats
    if (!DOWNLOAD_ANALYTICS.dailyStats.has(today)) {
        DOWNLOAD_ANALYTICS.dailyStats.set(today, {
            downloads: 0,
            bytes: 0,
            completed: 0,
            failed: 0
        });
    }
    
    const dailyStat = DOWNLOAD_ANALYTICS.dailyStats.get(today);
    
    // Hourly stats
    const hourKey = `${today}-${hour}`;
    if (!DOWNLOAD_ANALYTICS.hourlyStats.has(hourKey)) {
        DOWNLOAD_ANALYTICS.hourlyStats.set(hourKey, {
            downloads: 0,
            bytes: 0
        });
    }
    
    const hourlyStat = DOWNLOAD_ANALYTICS.hourlyStats.get(hourKey);
    
    // Category stats
    const category = downloadItem.category || 'other';
    if (!DOWNLOAD_ANALYTICS.categoryStats.has(category)) {
        DOWNLOAD_ANALYTICS.categoryStats.set(category, {
            downloads: 0,
            bytes: 0
        });
    }
    
    const categoryStat = DOWNLOAD_ANALYTICS.categoryStats.get(category);
    
    switch (event) {
        case 'created':
            dailyStat.downloads++;
            hourlyStat.downloads++;
            categoryStat.downloads++;
            break;
        case 'completed':
            dailyStat.completed++;
            dailyStat.bytes += downloadItem.totalBytes || 0;
            hourlyStat.bytes += downloadItem.totalBytes || 0;
            categoryStat.bytes += downloadItem.totalBytes || 0;
            DOWNLOAD_ANALYTICS.totalBytes += downloadItem.totalBytes || 0;
            break;
        case 'failed':
            dailyStat.failed++;
            break;
        case 'progress':
            // Speed tracking
            if (downloadItem.speed) {
                DOWNLOAD_ANALYTICS.speedHistory.push({
                    timestamp: Date.now(),
                    speed: downloadItem.speed,
                    downloadId: downloadItem.id
                });
                
                // Keep only last 100 speed records
                if (DOWNLOAD_ANALYTICS.speedHistory.length > 100) {
                    DOWNLOAD_ANALYTICS.speedHistory.shift();
                }
            }
            break;
    }
    
    // Save analytics periodically
    saveAnalytics();
}

// 💾 Storage Functions
async function loadSettings() {
    return new Promise((resolve) => {
        chrome.storage.local.get(['advancedSettings'], (result) => {
            if (result.advancedSettings) {
                ADVANCED_SETTINGS = { ...ADVANCED_SETTINGS, ...result.advancedSettings };
            }
            console.log('📋 Ayarlar yüklendi:', ADVANCED_SETTINGS);
            resolve();
        });
    });
}

async function saveSettings() {
    return new Promise((resolve) => {
        chrome.storage.local.set({ advancedSettings: ADVANCED_SETTINGS }, () => {
            console.log('💾 Ayarlar kaydedildi');
            resolve();
        });
    });
}

async function loadAnalytics() {
    return new Promise((resolve) => {
        chrome.storage.local.get(['downloadAnalytics'], (result) => {
            if (result.downloadAnalytics) {
                DOWNLOAD_ANALYTICS = { ...DOWNLOAD_ANALYTICS, ...result.downloadAnalytics };
                // Map'leri yeniden oluştur
                DOWNLOAD_ANALYTICS.dailyStats = new Map(result.downloadAnalytics.dailyStats || []);
                DOWNLOAD_ANALYTICS.hourlyStats = new Map(result.downloadAnalytics.hourlyStats || []);
                DOWNLOAD_ANALYTICS.categoryStats = new Map(result.downloadAnalytics.categoryStats || []);
            }
            console.log('📊 Analytics yüklendi');
            resolve();
        });
    });
}

async function saveAnalytics() {
    const analyticsToSave = {
        ...DOWNLOAD_ANALYTICS,
        dailyStats: Array.from(DOWNLOAD_ANALYTICS.dailyStats.entries()),
        hourlyStats: Array.from(DOWNLOAD_ANALYTICS.hourlyStats.entries()),
        categoryStats: Array.from(DOWNLOAD_ANALYTICS.categoryStats.entries())
    };
    
    chrome.storage.local.set({ downloadAnalytics: analyticsToSave });
}

async function loadSecurityLists() {
    return new Promise((resolve) => {
        chrome.storage.local.get(['blacklistDomains', 'whitelistDomains'], (result) => {
            if (result.blacklistDomains) {
                BLACKLIST_DOMAINS = new Set(result.blacklistDomains);
            }
            if (result.whitelistDomains) {
                WHITELIST_DOMAINS = new Set(result.whitelistDomains);
            }
            console.log('🛡️ Güvenlik listeleri yüklendi');
            resolve();
        });
    });
}

async function saveSecurityLists() {
    chrome.storage.local.set({
        blacklistDomains: Array.from(BLACKLIST_DOMAINS),
        whitelistDomains: Array.from(WHITELIST_DOMAINS)
    });
}

// 🔔 Gelişmiş Bildirim Sistemi
function showNotification(title, message, type = 'basic') {
    if (!ADVANCED_SETTINGS.notifications.completion && type === 'complete') return;
    if (!ADVANCED_SETTINGS.notifications.errors && type === 'error') return;
    
    chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icons/icon48.png',
        title: title,
        message: message
    });
    
    // Ses bildirimi
    if (ADVANCED_SETTINGS.notifications.sounds) {
        // Chrome extension'larda ses çalma sınırlı
        // Content script üzerinden yapılabilir
        notifyContentScript('PLAY_SOUND', { type });
    }
}

// 📱 Content Script Bildirimi
function notifyContentScript(action, data) {
    chrome.tabs.query({}, (tabs) => {
        tabs.forEach(tab => {
            chrome.tabs.sendMessage(tab.id, { action, data }, () => {
                if (chrome.runtime.lastError) {
                    // Content script yüklenmemiş, normal durum
                }
            });
        });
    });
}

// 🎯 Badge Güncelleme
function updateBadge() {
    const activeCount = ACTIVE_DOWNLOADS.size;
    
    if (activeCount > 0) {
        chrome.action.setBadgeText({ text: activeCount.toString() });
        chrome.action.setBadgeBackgroundColor({ color: THEMES[ADVANCED_SETTINGS.theme].primary });
    } else {
        chrome.action.setBadgeText({ text: '' });
    }
}

// ⏰ Context Menu Oluşturma
function createContextMenus() {
    chrome.contextMenus.removeAll(() => {
        chrome.contextMenus.create({
            id: 'download-with-manager',
            title: 'İndirme Yöneticisi ile İndir',
            contexts: ['link']
        });
        
        chrome.contextMenus.create({
            id: 'harvest-links',
            title: 'Sayfadaki Linkleri Topla',
            contexts: ['page']
        });
        
        chrome.contextMenus.create({
            id: 'generate-qr',
            title: 'QR Kod Oluştur',
            contexts: ['link']
        });
    });
}

// Context menu click handler
chrome.contextMenus.onClicked.addListener((info, tab) => {
    switch (info.menuItemId) {
        case 'download-with-manager':
            if (info.linkUrl) {
                handleStartDownload({ url: info.linkUrl }, () => {});
            }
            break;
        case 'harvest-links':
            chrome.tabs.sendMessage(tab.id, { action: 'HARVEST_LINKS' });
            break;
        case 'generate-qr':
            if (info.linkUrl) {
                handleGenerateQR({ url: info.linkUrl }, () => {});
            }
            break;
    }
});

// ⏰ Alarm Sistemi
function setupAlarms() {
    // Günlük temizlik
    chrome.alarms.create('dailyCleanup', { periodInMinutes: 1440 }); // 24 saat
    
    // Analytics kaydetme
    chrome.alarms.create('saveAnalytics', { periodInMinutes: 30 });
    
    // Zamanlanmış indirme kontrolü
    chrome.alarms.create('checkScheduled', { periodInMinutes: 1 });
}

chrome.alarms.onAlarm.addListener((alarm) => {
    switch (alarm.name) {
        case 'dailyCleanup':
            performDailyCleanup();
            break;
        case 'saveAnalytics':
            saveAnalytics();
            break;
        case 'checkScheduled':
            checkScheduledDownloads();
            break;
    }
});

// 🧹 Günlük Temizlik
function performDailyCleanup() {
    console.log('🧹 Günlük temizlik başlatıldı');
    
    // Eski analytics verilerini temizle (30 günden eski)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    for (const [date] of DOWNLOAD_ANALYTICS.dailyStats) {
        if (new Date(date) < thirtyDaysAgo) {
            DOWNLOAD_ANALYTICS.dailyStats.delete(date);
        }
    }
    
    // Eski speed history temizle
    const oneDayAgo = Date.now() - (24 * 60 * 60 * 1000);
    DOWNLOAD_ANALYTICS.speedHistory = DOWNLOAD_ANALYTICS.speedHistory.filter(
        record => record.timestamp > oneDayAgo
    );
    
    saveAnalytics();
    console.log('✅ Günlük temizlik tamamlandı');
}

// Bu sadece başlangıç - devamı gelecek...
console.log('📦 Background script temel yapısı yüklendi - Devam ediyor...');// 🔄 İndirme Tamamlanma Handler'ı
async function handleDownloadComplete(downloadItem) {
    console.log('✅ İndirme tamamlandı:', downloadItem.filename);
    
    ACTIVE_DOWNLOADS.delete(downloadItem.id);
    downloadItem.completedAt = Date.now();
    
    // Hash verification
    if (ADVANCED_SETTINGS.security.hashVerification) {
        await verifyFileHash(downloadItem);
    }
    
    // Virus scanning
    if (ADVANCED_SETTINGS.advanced.virusScanning) {
        await scanForVirus(downloadItem);
    }
    
    // Preview generation
    if (downloadItem.category === 'image') {
        downloadItem.preview = await generatePreview(downloadItem);
    }
    
    // History'e ekle
    DOWNLOAD_HISTORY.push({
        ...downloadItem,
        completedAt: Date.now()
    });
    
    // Analytics güncelle
    updateAnalytics('completed', downloadItem);
    
    // Bildirim gönder
    showNotification('✅ İndirme Tamamlandı', downloadItem.filename, 'complete');
    
    // Content script'lere bildir
    notifyContentScript('DOWNLOAD_COMPLETED', downloadItem);
    
    // Email bildirim
    if (ADVANCED_SETTINGS.notifications.email) {
        await sendEmailNotification('complete', downloadItem);
    }
    
    // Webhook bildirim
    if (ADVANCED_SETTINGS.notifications.webhook) {
        await sendWebhookNotification('complete', downloadItem);
    }
    
    updateBadge();
}

// ❌ İndirme Hata Handler'ı
async function handleDownloadError(downloadItem, error) {
    console.error('❌ İndirme hatası:', downloadItem.filename, error);
    
    downloadItem.error = error || 'Bilinmeyen hata';
    downloadItem.failedAt = Date.now();
    ACTIVE_DOWNLOADS.delete(downloadItem.id);
    
    // Analytics güncelle
    updateAnalytics('failed', downloadItem);
    
    // Otomatik yeniden deneme
    if (downloadItem.retryCount < ADVANCED_SETTINGS.advanced.retryCount) {
        downloadItem.retryCount++;
        console.log(`🔄 Otomatik yeniden deneme (${downloadItem.retryCount}/${ADVANCED_SETTINGS.advanced.retryCount}):`, downloadItem.filename);
        
        setTimeout(() => {
            handleRetryDownload(downloadItem.id, () => {});
        }, 5000 * downloadItem.retryCount); // Exponential backoff
    } else {
        // Bildirim gönder
        showNotification('❌ İndirme Hatası', `${downloadItem.filename}: ${downloadItem.error}`, 'error');
        
        // Content script'lere bildir
        notifyContentScript('DOWNLOAD_ERROR', downloadItem);
    }
    
    updateBadge();
}

// 🔄 Yeniden Deneme
async function handleRetryDownload(downloadId, sendResponse) {
    try {
        const downloadItem = DOWNLOAD_QUEUE.get(downloadId);
        if (!downloadItem) {
            sendResponse({ success: false, error: 'İndirme bulunamadı' });
            return;
        }
        
        console.log('🔄 İndirme yeniden deneniyor:', downloadItem.filename);
        
        const newDownloadId = await new Promise((resolve, reject) => {
            chrome.downloads.download({
                url: downloadItem.url,
                filename: downloadItem.originalFilename || downloadItem.filename
            }, (id) => {
                if (chrome.runtime.lastError) {
                    reject(new Error(chrome.runtime.lastError.message));
                } else {
                    resolve(id);
                }
            });
        });
        
        // Eski kaydı sil, yenisini ekle
        DOWNLOAD_QUEUE.delete(downloadId);
        DOWNLOAD_QUEUE.set(newDownloadId, {
            ...downloadItem,
            id: newDownloadId,
            state: 'in_progress',
            startTime: Date.now(),
            error: null,
            failedAt: null
        });
        
        ACTIVE_DOWNLOADS.delete(downloadId);
        ACTIVE_DOWNLOADS.add(newDownloadId);
        
        sendResponse({ success: true, downloadId: newDownloadId });
        
    } catch (error) {
        console.error('❌ Yeniden deneme hatası:', error);
        sendResponse({ success: false, error: error.message });
    }
}

// ⏸️ İndirme Duraklat
function handlePauseDownload(request, sendResponse) {
    chrome.downloads.pause(request.downloadId, () => {
        if (chrome.runtime.lastError) {
            sendResponse({ success: false, error: chrome.runtime.lastError.message });
        } else {
            const downloadItem = DOWNLOAD_QUEUE.get(request.downloadId);
            if (downloadItem) {
                downloadItem.pausedAt = Date.now();
                DOWNLOAD_QUEUE.set(request.downloadId, downloadItem);
            }
            sendResponse({ success: true });
        }
    });
}

// ▶️ İndirme Devam Ettir
function handleResumeDownload(request, sendResponse) {
    chrome.downloads.resume(request.downloadId, () => {
        if (chrome.runtime.lastError) {
            sendResponse({ success: false, error: chrome.runtime.lastError.message });
        } else {
            const downloadItem = DOWNLOAD_QUEUE.get(request.downloadId);
            if (downloadItem) {
                downloadItem.resumedAt = Date.now();
                downloadItem.pausedAt = null;
                DOWNLOAD_QUEUE.set(request.downloadId, downloadItem);
            }
            sendResponse({ success: true });
        }
    });
}

// 🗑️ İndirme İptal
function handleCancelDownload(request, sendResponse) {
    chrome.downloads.cancel(request.downloadId, () => {
        if (chrome.runtime.lastError) {
            sendResponse({ success: false, error: chrome.runtime.lastError.message });
        } else {
            DOWNLOAD_QUEUE.delete(request.downloadId);
            ACTIVE_DOWNLOADS.delete(request.downloadId);
            updateBadge();
            sendResponse({ success: true });
        }
    });
}

// ⚡ Öncelik Ayarlama
function handleSetPriority(downloadId, priority, sendResponse) {
    const downloadItem = DOWNLOAD_QUEUE.get(downloadId);
    if (downloadItem) {
        downloadItem.priority = priority;
        DOWNLOAD_QUEUE.set(downloadId, downloadItem);
        
        // Priority'ye göre sıralama (gelecek özellik)
        console.log('⚡ Öncelik güncellendi:', downloadId, priority);
        sendResponse({ success: true });
    } else {
        sendResponse({ success: false, error: 'İndirme bulunamadı' });
    }
}

// 📊 Kategorileri Al
function handleGetCategories(sendResponse) {
    const categories = {};
    
    // Queue'daki tamamlanan indirmeler
    DOWNLOAD_QUEUE.forEach(item => {
        if (item.state === 'complete') {
            const category = item.category || 'other';
            categories[category] = (categories[category] || 0) + 1;
        }
    });
    
    // History'deki indirmeler
    DOWNLOAD_HISTORY.forEach(item => {
        const category = item.category || 'other';
        categories[category] = (categories[category] || 0) + 1;
    });
    
    console.log('📊 Kategoriler:', categories);
    sendResponse(categories);
}

// 🎨 Tema Güncelleme
function handleUpdateTheme(request, sendResponse) {
    ADVANCED_SETTINGS.theme = request.theme;
    saveSettings();
    
    // Content script'lere tema değişikliğini bildir
    notifyContentScript('THEME_CHANGED', { theme: request.theme });
    
    // Badge rengini güncelle
    updateBadge();
    
    sendResponse({ success: true });
}

// ⚙️ Ayarları Güncelle
async function handleUpdateSettings(request, sendResponse) {
    try {
        ADVANCED_SETTINGS = { ...ADVANCED_SETTINGS, ...request.settings };
        await saveSettings();
        
        // Ayar değişikliklerini uygula
        if (request.settings.security) {
            await saveSecurityLists();
        }
        
        console.log('✅ Ayarlar güncellendi:', request.settings);
        sendResponse({ success: true });
        
    } catch (error) {
        console.error('❌ Ayar güncelleme hatası:', error);
        sendResponse({ success: false, error: error.message });
    }
}

// 📋 Ayarları Al
async function handleGetSettings(sendResponse) {
    try {
        await loadSettings();
        sendResponse({ success: true, settings: ADVANCED_SETTINGS });
    } catch (error) {
        console.error('❌ Ayar okuma hatası:', error);
        sendResponse({ success: false, error: error.message });
    }
}

// 📦 Toplu İndirme (Gelişmiş)
async function handleBatchDownload(request, sendResponse) {
    try {
        const { urls, options = {} } = request;
        console.log('📦 Toplu indirme başlatılıyor:', urls.length, 'URL');
        
        const results = [];
        const maxConcurrent = options.maxConcurrent || ADVANCED_SETTINGS.manager.maxConcurrent;
        
        // Concurrent download limiti ile işle
        for (let i = 0; i < urls.length; i += maxConcurrent) {
            const batch = urls.slice(i, i + maxConcurrent);
            const batchPromises = batch.map(async (url) => {
                try {
                    // Smart filename
                    let filename = url.trim().split('/').pop();
                    if (ADVANCED_SETTINGS.automation.smartNaming) {
                        filename = await generateSmartFilename(url.trim(), filename);
                    }
                    
                    const downloadId = await new Promise((resolve, reject) => {
                        chrome.downloads.download({
                            url: url.trim(),
                            filename: filename,
                            saveAs: false
                        }, (id) => {
                            if (chrome.runtime.lastError) {
                                reject(new Error(chrome.runtime.lastError.message));
                            } else {
                                resolve(id);
                            }
                        });
                    });
                    
                    return { url, success: true, downloadId, filename };
                    
                } catch (error) {
                    return { url, success: false, error: error.message };
                }
            });
            
            const batchResults = await Promise.all(batchPromises);
            results.push(...batchResults);
            
            // Batch'ler arası kısa bekleme
            if (i + maxConcurrent < urls.length) {
                await new Promise(resolve => setTimeout(resolve, 1000));
            }
        }
        
        const successCount = results.filter(r => r.success).length;
        const errorCount = results.filter(r => !r.success).length;
        
        console.log('📊 Toplu indirme tamamlandı:', successCount, 'başarılı,', errorCount, 'hatalı');
        
        // Bildirim gönder
        showNotification('📦 Toplu İndirme', `${successCount} başarılı, ${errorCount} hatalı`);
        
        sendResponse({
            success: true,
            results,
            summary: { successCount, errorCount, total: urls.length }
        });
        
    } catch (error) {
        console.error('❌ Toplu indirme genel hatası:', error);
        sendResponse({ success: false, error: error.message });
    }
}

// ⏰ Zamanlanmış İndirme (Gelişmiş)
function handleScheduleDownload(request, sendResponse) {
    const { url, filename, scheduleTime, options = {} } = request;
    
    const scheduleDate = new Date(scheduleTime);
    const now = new Date();
    
    if (scheduleDate <= now) {
        sendResponse({ success: false, error: 'Zamanlama tarihi geçmişte olamaz' });
        return;
    }
    
    const delay = scheduleDate.getTime() - now.getTime();
    const scheduleId = `schedule_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Zamanlanmış indirmeyi kaydet
    SCHEDULED_DOWNLOADS.set(scheduleId, {
        id: scheduleId,
        url,
        filename: filename || url.split('/').pop(),
        scheduleTime: scheduleDate.toISOString(),
        options,
        status: 'scheduled',
        createdAt: now.toISOString()
    });
    
    console.log('⏰ İndirme zamanlandı:', filename, 'için', delay, 'ms sonra');
    
    // Timeout ayarla
    setTimeout(async () => {
        const scheduledItem = SCHEDULED_DOWNLOADS.get(scheduleId);
        if (scheduledItem && scheduledItem.status === 'scheduled') {
            try {
                // Smart filename
                let smartFilename = scheduledItem.filename;
                if (ADVANCED_SETTINGS.automation.smartNaming) {
                    smartFilename = await generateSmartFilename(scheduledItem.url, scheduledItem.filename);
                }
                
                chrome.downloads.download({
                    url: scheduledItem.url,
                    filename: smartFilename,
                    saveAs: false
                }, (downloadId) => {
                    if (chrome.runtime.lastError) {
                        console.error('❌ Zamanlanmış indirme hatası:', chrome.runtime.lastError);
                        scheduledItem.status = 'failed';
                        scheduledItem.error = chrome.runtime.lastError.message;
                    } else {
                        console.log('✅ Zamanlanmış indirme başlatıldı:', downloadId);
                        scheduledItem.status = 'started';
                        scheduledItem.downloadId = downloadId;
                        
                        // Bildirim gönder
                        showNotification('⏰ Zamanlanmış İndirme', `${smartFilename} indirme başlatıldı`);
                    }
                    
                    SCHEDULED_DOWNLOADS.set(scheduleId, scheduledItem);
                });
                
            } catch (error) {
                console.error('❌ Zamanlanmış indirme hatası:', error);
                scheduledItem.status = 'failed';
                scheduledItem.error = error.message;
                SCHEDULED_DOWNLOADS.set(scheduleId, scheduledItem);
            }
        }
    }, delay);
    
    sendResponse({
        success: true,
        scheduleId,
        message: `İndirme ${scheduleDate.toLocaleString('tr-TR')} tarihinde başlatılacak`
    });
}

// 📅 Zamanlanmış İndirmeleri Al
function handleGetScheduledDownloads(sendResponse) {
    const scheduled = Array.from(SCHEDULED_DOWNLOADS.values());
    console.log('📅 Zamanlanmış indirmeler:', scheduled.length);
    sendResponse(scheduled);
}

// ❌ Zamanlanmış İndirme İptal
function handleCancelScheduledDownload(request, sendResponse) {
    const { scheduleId } = request;
    
    if (SCHEDULED_DOWNLOADS.has(scheduleId)) {
        const scheduledItem = SCHEDULED_DOWNLOADS.get(scheduleId);
        scheduledItem.status = 'cancelled';
        scheduledItem.cancelledAt = new Date().toISOString();
        
        SCHEDULED_DOWNLOADS.set(scheduleId, scheduledItem);
        
        console.log('❌ Zamanlanmış indirme iptal edildi:', scheduleId);
        sendResponse({ success: true });
    } else {
        sendResponse({ success: false, error: 'Zamanlanmış indirme bulunamadı' });
    }
}

// 📊 Analytics Al
function handleGetAnalytics(sendResponse) {
    const analytics = {
        ...DOWNLOAD_ANALYTICS,
        dailyStats: Object.fromEntries(DOWNLOAD_ANALYTICS.dailyStats),
        hourlyStats: Object.fromEntries(DOWNLOAD_ANALYTICS.hourlyStats),
        categoryStats: Object.fromEntries(DOWNLOAD_ANALYTICS.categoryStats),
        activeDownloads: ACTIVE_DOWNLOADS.size,
        queueSize: DOWNLOAD_QUEUE.size,
        historySize: DOWNLOAD_HISTORY.length,
        scheduledCount: Array.from(SCHEDULED_DOWNLOADS.values()).filter(s => s.status === 'scheduled').length
    };
    
    console.log('📊 Analytics gönderiliyor');
    sendResponse(analytics);
}

// 📤 Veri Export
async function handleExportData(request, sendResponse) {
    try {
        const { format = 'json', includeHistory = true, includeAnalytics = true } = request;
        
        const exportData = {
            version: '3.0',
            exportDate: new Date().toISOString(),
            settings: ADVANCED_SETTINGS
        };
        
        if (includeHistory) {
            exportData.history = DOWNLOAD_HISTORY;
            exportData.queue = Array.from(DOWNLOAD_QUEUE.values());
        }
        
        if (includeAnalytics) {
            exportData.analytics = {
                ...DOWNLOAD_ANALYTICS,
                dailyStats: Object.fromEntries(DOWNLOAD_ANALYTICS.dailyStats),
                hourlyStats: Object.fromEntries(DOWNLOAD_ANALYTICS.hourlyStats),
                categoryStats: Object.fromEntries(DOWNLOAD_ANALYTICS.categoryStats)
            };
        }
        
        let exportContent;
        let mimeType;
        let filename;
        
        switch (format) {
            case 'csv':
                exportContent = convertToCSV(DOWNLOAD_HISTORY);
                mimeType = 'text/csv';
                filename = `download_history_${new Date().toISOString().slice(0, 10)}.csv`;
                break;
            case 'json':
            default:
                exportContent = JSON.stringify(exportData, null, 2);
                mimeType = 'application/json';
                filename = `download_manager_export_${new Date().toISOString().slice(0, 10)}.json`;
                break;
        }
        
        // Blob oluştur ve download et
        const blob = new Blob([exportContent], { type: mimeType });
        const url = URL.createObjectURL(blob);
        
        chrome.downloads.download({
            url: url,
            filename: filename,
            saveAs: true
        }, (downloadId) => {
            if (chrome.runtime.lastError) {
                sendResponse({ success: false, error: chrome.runtime.lastError.message });
            } else {
                console.log('📤 Veri export edildi:', filename);
                sendResponse({ success: true, downloadId, filename });
            }
        });
        
    } catch (error) {
        console.error('❌ Export hatası:', error);
        sendResponse({ success: false, error: error.message });
    }
}

// 📥 Veri Import
async function handleImportData(request, sendResponse) {
    try {
        const { data } = request;
        const importData = JSON.parse(data);
        
        if (importData.version && importData.settings) {
            // Ayarları import et
            ADVANCED_SETTINGS = { ...ADVANCED_SETTINGS, ...importData.settings };
            await saveSettings();
        }
        
        if (importData.history) {
            // History'yi import et
            DOWNLOAD_HISTORY.push(...importData.history);
        }
        
        if (importData.analytics) {
            // Analytics'i import et
            const analytics = importData.analytics;
            if (analytics.dailyStats) {
                DOWNLOAD_ANALYTICS.dailyStats = new Map(Object.entries(analytics.dailyStats));
            }
            if (analytics.hourlyStats) {
                DOWNLOAD_ANALYTICS.hourlyStats = new Map(Object.entries(analytics.hourlyStats));
            }
            if (analytics.categoryStats) {
                DOWNLOAD_ANALYTICS.categoryStats = new Map(Object.entries(analytics.categoryStats));
            }
            
            await saveAnalytics();
        }
        
        console.log('📥 Veri import edildi');
        sendResponse({ success: true, message: 'Veriler başarıyla import edildi' });
        
    } catch (error) {
        console.error('❌ Import hatası:', error);
        sendResponse({ success: false, error: error.message });
    }
}

// CSV Converter
function convertToCSV(data) {
    if (!data || data.length === 0) return '';
    
    const headers = ['Filename', 'URL', 'Category', 'Size', 'Start Time', 'Completed Time', 'State'];
    const csvRows = [headers.join(',')];
    
    data.forEach(item => {
        const row = [
            `"${item.filename || ''}"`,
            `"${item.url || ''}"`,
            `"${item.category || ''}"`,
            item.totalBytes || 0,
            item.startTime ? new Date(item.startTime).toISOString() : '',
            item.completedAt ? new Date(item.completedAt).toISOString() : '',
            `"${item.state || ''}"`
        ];
        csvRows.push(row.join(','));
    });
    
    return csvRows.join('\n');
}

// 🛡️ Güvenlik Fonksiyonları
function handleAddToBlacklist(request, sendResponse) {
    const { domain } = request;
    BLACKLIST_DOMAINS.add(domain);
    saveSecurityLists();
    console.log('🚫 Domain blacklist\'e eklendi:', domain);
    sendResponse({ success: true });
}

function handleRemoveFromBlacklist(request, sendResponse) {
    const { domain } = request;
    BLACKLIST_DOMAINS.delete(domain);
    saveSecurityLists();
    console.log('✅ Domain blacklist\'ten çıkarıldı:', domain);
    sendResponse({ success: true });
}

function handleGetBlacklist(sendResponse) {
    sendResponse(Array.from(BLACKLIST_DOMAINS));
}

function handleAddToWhitelist(request, sendResponse) {
    const { domain } = request;
    WHITELIST_DOMAINS.add(domain);
    saveSecurityLists();
    console.log('✅ Domain whitelist\'e eklendi:', domain);
    sendResponse({ success: true });
}

function handleRemoveFromWhitelist(request, sendResponse) {
    const { domain } = request;
    WHITELIST_DOMAINS.delete(domain);
    saveSecurityLists();
    console.log('❌ Domain whitelist\'ten çıkarıldı:', domain);
    sendResponse({ success: true });
}

function handleGetWhitelist(sendResponse) {
    sendResponse(Array.from(WHITELIST_DOMAINS));
}

console.log('🎉 Background script tamamen yüklendi - Tüm özellikler aktif!');