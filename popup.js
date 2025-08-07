// 🚀 Gelişmiş İndirme Yöneticisi Popup - V3.0 ULTIMATE
console.log('🚀 Popup başlatıldı - V3.0 ULTIMATE');

document.addEventListener('DOMContentLoaded', () => {
    // 🎯 Global Variables
    let downloadsList = [];
    let scheduledDownloads = [];
    let analytics = {};
    let selectedDownloads = new Set();
    let refreshInterval;
    let currentTheme = 'light';
    
    // 📱 Element References
    const elements = {
        // Header
        downloadStats: document.getElementById('download-stats'),
        themeToggle: document.getElementById('theme-toggle'),
        clearAllBtn: document.getElementById('clear-all-btn'),
        
        // Quick Stats
        activeCount: document.getElementById('active-count'),
        completedCount: document.getElementById('completed-count'),
        scheduledCount: document.getElementById('scheduled-count'),
        totalSize: document.getElementById('total-size'),
        
        // Tabs
        tabs: document.querySelectorAll('.tab'),
        panes: document.querySelectorAll('.tab-pane'),
        
        // Downloads Tab
        searchInput: document.getElementById('search-input'),
        searchClear: document.getElementById('search-clear'),
        filterStatus: document.getElementById('filter-status'),
        filterCategory: document.getElementById('filter-category'),
        filterSort: document.getElementById('filter-sort'),
        downloadList: document.getElementById('download-list'),
        
        // Bulk Actions
        selectAllBtn: document.getElementById('select-all-btn'),
        pauseSelectedBtn: document.getElementById('pause-selected-btn'),
        resumeSelectedBtn: document.getElementById('resume-selected-btn'),
        cancelSelectedBtn: document.getElementById('cancel-selected-btn'),
        
        // Tools Tab
        manualUrl: document.getElementById('manual-url'),
        manualFilename: document.getElementById('manual-filename'),
        manualSaveAs: document.getElementById('manual-save-as'),
        manualSmartNaming: document.getElementById('manual-smart-naming'),
        startDownloadBtn: document.getElementById('start-download-btn'),
        
        batchUrls: document.getElementById('batch-urls'),
        batchConcurrent: document.getElementById('batch-concurrent'),
        batchSmartNaming: document.getElementById('batch-smart-naming'),
        batchDownloadBtn: document.getElementById('batch-download-btn'),
        
        scheduledUrl: document.getElementById('scheduled-url'),
        scheduledFilename: document.getElementById('scheduled-filename'),
        scheduleTime: document.getElementById('schedule-time'),
        scheduleDownloadBtn: document.getElementById('schedule-download-btn'),
        scheduledDownloadsList: document.getElementById('scheduled-downloads-list'),
        
        // Analytics Tab
        totalDownloadsStat: document.getElementById('total-downloads-stat'),
        totalSizeStat: document.getElementById('total-size-stat'),
        avgSpeedStat: document.getElementById('avg-speed-stat'),
        successRateStat: document.getElementById('success-rate-stat'),
        
        // Charts
        dailyChart: document.getElementById('daily-chart'),
        hourlyChart: document.getElementById('hourly-chart'),
        categoryChart: document.getElementById('category-chart'),
        categoryList: document.getElementById('category-list'),
        
        // Security Tab
        blacklistDomain: document.getElementById('blacklist-domain'),
        addBlacklistBtn: document.getElementById('add-blacklist-btn'),
        blacklistDomains: document.getElementById('blacklist-domains'),
        whitelistDomain: document.getElementById('whitelist-domain'),
        addWhitelistBtn: document.getElementById('add-whitelist-btn'),
        whitelistDomains: document.getElementById('whitelist-domains'),
        
        // Settings
        themeRadios: document.querySelectorAll('input[name="theme"]'),
        notificationSound: document.getElementById('notification-sound')
    };
    
    // 🔧 Utility Functions
    const utils = {
        // Mesajlaşma API'si
        sendMessage: (action, data = {}) => {
            return new Promise(resolve => {
                chrome.runtime.sendMessage({ action, ...data }, response => {
                    if (chrome.runtime.lastError) {
                        console.error('Runtime error:', chrome.runtime.lastError);
                        resolve({ success: false, error: chrome.runtime.lastError.message });
                    } else {
                        resolve(response || { success: false });
                    }
                });
            });
        },
        
        // Dosya boyutu formatla
        formatBytes: (bytes, decimals = 2) => {
            if (bytes === 0) return '0 B';
            const k = 1024;
            const dm = decimals < 0 ? 0 : decimals;
            const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
            const i = Math.floor(Math.log(bytes) / Math.log(k));
            return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
        },
        
        // Hız formatla
        formatSpeed: (kbPerSec) => {
            if (kbPerSec >= 1024) {
                return `${(kbPerSec / 1024).toFixed(1)} MB/s`;
            }
            return `${kbPerSec.toFixed(0)} KB/s`;
        },
        
        // Tarih formatla
        formatDate: (timestamp) => {
            return new Date(timestamp).toLocaleString('tr-TR');
        },
        
        // Kategori ikonu al
        getCategoryIcon: (category) => {
            const icons = {
                'image': '🖼️',
                'video': '🎬',
                'audio': '🎵',
                'document': '📄',
                'archive': '📦',
                'software': '💿',
                'code': '💻',
                'ebook': '📚',
                'other': '📁'
            };
            return icons[category] || '📁';
        },
        
        // Durum ikonu al
        getStatusIcon: (state) => {
            const icons = {
                'complete': '✅',
                'in_progress': '📥',
                'interrupted': '❌',
                'paused': '⏸️'
            };
            return icons[state] || '❓';
        },
        
        // Ses çal
        playSound: (type = 'default') => {
            if (elements.notificationSound) {
                elements.notificationSound.play().catch(e => console.log('Ses çalınamadı:', e));
            }
        },
        
        // Toast bildirim göster
        showToast: (message, type = 'info') => {
            const toast = document.createElement('div');
            toast.className = `toast toast-${type}`;
            toast.textContent = message;
            document.body.appendChild(toast);
            
            setTimeout(() => {
                toast.classList.add('show');
            }, 100);
            
            setTimeout(() => {
                toast.classList.remove('show');
                setTimeout(() => {
                    document.body.removeChild(toast);
                }, 300);
            }, 3000);
        }
    };
    
    // 🎨 Theme Management
    const themeManager = {
        init: () => {
            // Kaydedilmiş temayı yükle
            chrome.storage.local.get(['theme'], (result) => {
                const theme = result.theme || 'light';
                themeManager.setTheme(theme);
            });
            
            // Theme toggle event
            if (elements.themeToggle) {
                elements.themeToggle.addEventListener('click', () => {
                    const themes = ['light', 'dark', 'blue'];
                    const currentIndex = themes.indexOf(currentTheme);
                    const nextTheme = themes[(currentIndex + 1) % themes.length];
                    themeManager.setTheme(nextTheme);
                });
            }
            
            // Theme radio buttons
            elements.themeRadios.forEach(radio => {
                radio.addEventListener('change', (e) => {
                    if (e.target.checked) {
                        themeManager.setTheme(e.target.value);
                    }
                });
            });
        },
        
        setTheme: (theme) => {
            currentTheme = theme;
            document.body.className = `theme-${theme}`;
            
            // Radio button'ı güncelle
            const radio = document.querySelector(`input[name="theme"][value="${theme}"]`);
            if (radio) radio.checked = true;
            
            // Theme'i kaydet
            chrome.storage.local.set({ theme });
            
            // Background'a bildir
            utils.sendMessage('updateTheme', { theme });
            
            console.log('🎨 Tema değiştirildi:', theme);
        }
    };
    
    // 🎯 Tab Management
    const tabManager = {
        init: () => {
            elements.tabs.forEach(tab => {
                tab.addEventListener('click', () => {
                    const tabName = tab.dataset.tab;
                    tabManager.switchTab(tabName);
                });
            });
        },
        
        switchTab: (tabName) => {
            // Tab'ları güncelle
            elements.tabs.forEach(t => t.classList.remove('active'));
            elements.panes.forEach(p => p.classList.remove('active'));
            
            const activeTab = document.querySelector(`[data-tab="${tabName}"]`);
            const activePane = document.getElementById(`${tabName}-tab`);
            
            if (activeTab) activeTab.classList.add('active');
            if (activePane) activePane.classList.add('active');
            
            // Tab'a özel işlemler
            switch (tabName) {
                case 'analytics':
                    setTimeout(() => analyticsManager.updateCharts(), 100);
                    break;
                case 'tools':
                    toolsManager.updateScheduledList();
                    break;
                case 'security':
                    securityManager.loadLists();
                    break;
            }
        }
    };
    
    // 📥 Download Management
    const downloadManager = {
        init: () => {
            // Search ve filter event'leri
            if (elements.searchInput) {
                elements.searchInput.addEventListener('input', () => downloadManager.renderFiltered());
            }
            if (elements.searchClear) {
                elements.searchClear.addEventListener('click', () => {
                    elements.searchInput.value = '';
                    downloadManager.renderFiltered();
                });
            }
            
            [elements.filterStatus, elements.filterCategory, elements.filterSort].forEach(filter => {
                if (filter) {
                    filter.addEventListener('change', () => downloadManager.renderFiltered());
                }
            });
            
            // Bulk actions
            if (elements.selectAllBtn) {
                elements.selectAllBtn.addEventListener('click', downloadManager.toggleSelectAll);
            }
            if (elements.pauseSelectedBtn) {
                elements.pauseSelectedBtn.addEventListener('click', () => downloadManager.bulkAction('pause'));
            }
            if (elements.resumeSelectedBtn) {
                elements.resumeSelectedBtn.addEventListener('click', () => downloadManager.bulkAction('resume'));
            }
            if (elements.cancelSelectedBtn) {
                elements.cancelSelectedBtn.addEventListener('click', () => downloadManager.bulkAction('cancel'));
            }
            
            // Clear all button
            if (elements.clearAllBtn) {
                elements.clearAllBtn.addEventListener('click', downloadManager.clearCompleted);
            }
        },
        
        render: (downloads) => {
            if (!elements.downloadList) return;
            
            if (!downloads || downloads.length === 0) {
                elements.downloadList.innerHTML = '<div class="empty-message">📭 İndirme bulunamadı.</div>';
                return;
            }
            
            elements.downloadList.innerHTML = downloads.map(item => {
                const filename = item.filename ? item.filename.split(/[\\/]/).pop() : 'Bilinmeyen dosya';
                const isComplete = item.state === 'complete';
                const isInProgress = item.state === 'in_progress';
                const isInterrupted = item.state === 'interrupted';
                const isPaused = item.state === 'paused';
                
                const progressPercent = item.totalBytes > 0 ?
                    Math.min(100, Math.round((item.bytesReceived / item.totalBytes) * 100)) : 0;
                
                const statusIcon = utils.getStatusIcon(item.state);
                const categoryIcon = utils.getCategoryIcon(item.category);
                
                let statusText = '';
                let statusClass = '';
                
                if (isComplete) {
                    statusText = `${statusIcon} Tamamlandı`;
                    statusClass = 'status-complete';
                } else if (isInterrupted) {
                    statusText = `${statusIcon} Hata: ${item.error || 'Bilinmeyen hata'}`;
                    statusClass = 'status-error';
                } else if (isPaused) {
                    statusText = `${statusIcon} Duraklatıldı`;
                    statusClass = 'status-paused';
                } else if (isInProgress) {
                    const speed = item.speed ? utils.formatSpeed(item.speed) : '0 KB/s';
                    statusText = `${statusIcon} İndiriliyor - ${utils.formatBytes(item.bytesReceived || 0)} / ${utils.formatBytes(item.totalBytes || 0)} (${speed})`;
                    statusClass = 'status-progress';
                }
                
                const isSelected = selectedDownloads.has(item.id);
                
                return `
                    <div class="download-item ${isSelected ? 'selected' : ''}" data-id="${item.id}">
                        <div class="download-checkbox">
                            <input type="checkbox" ${isSelected ? 'checked' : ''} onchange="downloadManager.toggleSelect(${item.id})">
                        </div>
                        <div class="download-icon">
                            ${categoryIcon}
                        </div>
                        <div class="download-info">
                            <div class="download-header">
                                <div class="filename" title="${item.filename || filename}">${filename}</div>
                                <div class="download-status ${statusClass}">${statusText}</div>
                            </div>
                            ${item.tags && item.tags.length > 0 ? `
                                <div class="download-tags">
                                    ${item.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                                </div>
                            ` : ''}
                            ${!isComplete && !isInterrupted ? `
                                <div class="progress-bar-container">
                                    <div class="progress-bar">
                                        <div class="progress" style="width: ${progressPercent}%"></div>
                                    </div>
                                    <div class="progress-text">${progressPercent}%</div>
                                </div>
                            ` : ''}
                            <div class="download-meta">
                                <span class="download-size">${utils.formatBytes(item.totalBytes || 0)}</span>
                                <span class="download-time">${utils.formatDate(item.startTime)}</span>
                                ${item.priority && item.priority !== 'normal' ? `<span class="priority priority-${item.priority}">⚡ ${item.priority}</span>` : ''}
                            </div>
                        </div>
                        <div class="download-actions">
                            ${isInProgress && !isPaused ? `
                                <button class="btn btn-control pause" data-id="${item.id}" title="Duraklat">⏸️</button>
                            ` : ''}
                            ${isPaused ? `
                                <button class="btn btn-control resume" data-id="${item.id}" title="Devam ettir">▶️</button>
                            ` : ''}
                            ${(isInProgress || isPaused || isInterrupted) ? `
                                <button class="btn btn-control cancel" data-id="${item.id}" title="İptal">🗑️</button>
                            ` : ''}
                            ${isInterrupted ? `
                                <button class="btn btn-control retry" data-id="${item.id}" title="Yeniden Dene">🔄</button>
                            ` : ''}
                            ${isComplete ? `
                                <button class="btn btn-control show" data-id="${item.id}" title="Klasörde göster">📁</button>
                            ` : ''}
                            <button class="btn btn-control copy" data-id="${item.id}" title="URL kopyala">📋</button>
                            <select class="priority-select" data-id="${item.id}" title="Öncelik">
                                <option value="low" ${item.priority === 'low' ? 'selected' : ''}>🔽 Düşük</option>
                                <option value="normal" ${item.priority === 'normal' ? 'selected' : ''}>➡️ Normal</option>
                                <option value="high" ${item.priority === 'high' ? 'selected' : ''}>🔼 Yüksek</option>
                            </select>
                        </div>
                    </div>
                `;
            }).join('');
        },
        
        renderFiltered: () => {
            const searchTerm = elements.searchInput?.value?.toLowerCase() || '';
            const statusFilter = elements.filterStatus?.value || '';
            const categoryFilter = elements.filterCategory?.value || '';
            const sortOption = elements.filterSort?.value || 'time';
            
            let filtered = [...downloadsList];
            
            // Arama filtresi
            if (searchTerm) {
                filtered = filtered.filter(item =>
                    (item.filename && item.filename.toLowerCase().includes(searchTerm)) ||
                    (item.url && item.url.toLowerCase().includes(searchTerm)) ||
                    (item.tags && item.tags.some(tag => tag.toLowerCase().includes(searchTerm)))
                );
            }
            
            // Durum filtresi
            if (statusFilter) {
                filtered = filtered.filter(item => item.state === statusFilter);
            }
            
            // Kategori filtresi
            if (categoryFilter) {
                filtered = filtered.filter(item => item.category === categoryFilter);
            }
            
            // Sıralama
            switch (sortOption) {
                case 'name':
                    filtered.sort((a, b) => {
                        const nameA = (a.filename || '').split(/[\\/]/).pop().toLowerCase();
                        const nameB = (b.filename || '').split(/[\\/]/).pop().toLowerCase();
                        return nameA.localeCompare(nameB);
                    });
                    break;
                case 'size':
                    filtered.sort((a, b) => (b.totalBytes || 0) - (a.totalBytes || 0));
                    break;
                case 'speed':
                    filtered.sort((a, b) => (b.speed || 0) - (a.speed || 0));
                    break;
                case 'time':
                default:
                    filtered.sort((a, b) => (b.startTime || 0) - (a.startTime || 0));
                    break;
            }
            
            downloadManager.render(filtered);
        },
        
        toggleSelect: (downloadId) => {
            if (selectedDownloads.has(downloadId)) {
                selectedDownloads.delete(downloadId);
            } else {
                selectedDownloads.add(downloadId);
            }
            downloadManager.renderFiltered();
        },
        
        toggleSelectAll: () => {
            if (selectedDownloads.size === downloadsList.length) {
                selectedDownloads.clear();
            } else {
                downloadsList.forEach(item => selectedDownloads.add(item.id));
            }
            downloadManager.renderFiltered();
        },
        
        bulkAction: async (action) => {
            if (selectedDownloads.size === 0) {
                utils.showToast('Lütfen en az bir indirme seçin', 'warning');
                return;
            }
            
            const promises = Array.from(selectedDownloads).map(downloadId => 
                utils.sendMessage(action, { downloadId })
            );
            
            try {
                await Promise.all(promises);
                utils.showToast(`${selectedDownloads.size} indirme için ${action} işlemi tamamlandı`, 'success');
                selectedDownloads.clear();
                setTimeout(updateUI, 500);
            } catch (error) {
                utils.showToast(`Bulk ${action} işlemi başarısız: ${error.message}`, 'error');
            }
        },
        
        clearCompleted: async () => {
            if (confirm('Tamamlanan tüm indirmeleri temizlemek istediğinizden emin misiniz?')) {
                try {
                    const response = await utils.sendMessage('removeDownloaded');
                    if (response.success) {
                        utils.showToast(`${response.removed || 0} indirme temizlendi`, 'success');
                        setTimeout(updateUI, 500);
                    } else {
                        utils.showToast('Temizleme işlemi başarısız', 'error');
                    }
                } catch (error) {
                    utils.showToast(`Temizleme hatası: ${error.message}`, 'error');
                }
            }
        }
    };
    
    // Bu sadece başlangıç - devamı gelecek...
    console.log('📦 Popup temel yapısı yüklendi - Devam ediyor...');
    
    // Expose functions to global scope for HTML onclick handlers
    window.downloadManager = downloadManager;
    
    // Initialize
    themeManager.init();
    tabManager.init();
    downloadManager.init();
});    // 🛠️ Tools Management
    const toolsManager = {
        init: () => {
            // Manuel indirme
            if (elements.startDownloadBtn) {
                elements.startDownloadBtn.addEventListener('click', toolsManager.startManualDownload);
            }
            
            // Toplu indirme
            if (elements.batchDownloadBtn) {
                elements.batchDownloadBtn.addEventListener('click', toolsManager.startBatchDownload);
            }
            
            // Zamanlanmış indirme
            if (elements.scheduleDownloadBtn) {
                elements.scheduleDownloadBtn.addEventListener('click', toolsManager.scheduleDownload);
            }
            
            // QR Code generator
            const generateQRBtn = document.getElementById('generate-qr-btn');
            if (generateQRBtn) {
                generateQRBtn.addEventListener('click', toolsManager.generateQR);
            }
            
            // Link harvester
            const harvestLinksBtn = document.getElementById('harvest-links-btn');
            if (harvestLinksBtn) {
                harvestLinksBtn.addEventListener('click', toolsManager.harvestLinks);
            }
            
            // Advanced search
            const advancedSearchBtn = document.getElementById('advanced-search-btn');
            if (advancedSearchBtn) {
                advancedSearchBtn.addEventListener('click', toolsManager.advancedSearch);
            }
        },
        
        startManualDownload: async () => {
            const url = elements.manualUrl?.value?.trim();
            const filename = elements.manualFilename?.value?.trim();
            const saveAs = elements.manualSaveAs?.checked || false;
            const smartNaming = elements.manualSmartNaming?.checked || false;
            
            if (!url) {
                utils.showToast('Lütfen geçerli bir URL girin!', 'warning');
                return;
            }
            
            try {
                new URL(url);
            } catch {
                utils.showToast('Geçersiz URL formatı!', 'error');
                return;
            }
            
            elements.startDownloadBtn.textContent = '🔄 İndiriliyor...';
            elements.startDownloadBtn.disabled = true;
            
            try {
                console.log('🚀 Manuel indirme başlatılıyor:', url);
                
                const response = await utils.sendMessage('startDownload', {
                    url: url,
                    filename: filename || url.split('/').pop(),
                    saveAs: saveAs,
                    smartNaming: smartNaming
                });
                
                console.log('📤 İndirme response:', response);
                
                if (response.success) {
                    utils.showToast(`✅ İndirme başlatıldı! ${filename || url.split('/').pop()}`, 'success');
                    utils.playSound('success');
                    
                    if (elements.manualUrl) elements.manualUrl.value = '';
                    if (elements.manualFilename) elements.manualFilename.value = '';
                    
                    setTimeout(updateUI, 500);
                } else {
                    utils.showToast(`❌ İndirme başlatılamadı: ${response.error}`, 'error');
                }
            } catch (error) {
                console.error('Manuel indirme hatası:', error);
                utils.showToast(`❌ İndirme hatası: ${error.message}`, 'error');
            } finally {
                elements.startDownloadBtn.textContent = '🚀 İndirmeyi Başlat';
                elements.startDownloadBtn.disabled = false;
            }
        },
        
        startBatchDownload: async () => {
            const urlText = elements.batchUrls?.value?.trim();
            if (!urlText) {
                utils.showToast('Lütfen en az bir URL girin!', 'warning');
                return;
            }
            
            const urls = urlText.split('\n').filter(url => url.trim());
            if (urls.length === 0) {
                utils.showToast('Lütfen geçerli URL\'ler girin!', 'warning');
                return;
            }
            
            const maxConcurrent = parseInt(elements.batchConcurrent?.value) || 3;
            const smartNaming = elements.batchSmartNaming?.checked || false;
            
            elements.batchDownloadBtn.textContent = '🔄 İndiriliyor...';
            elements.batchDownloadBtn.disabled = true;
            
            try {
                console.log('📦 Toplu indirme başlatılıyor:', urls.length, 'URL');
                
                const response = await utils.sendMessage('batchDownload', {
                    urls: urls,
                    options: {
                        maxConcurrent: maxConcurrent,
                        smartNaming: smartNaming
                    }
                });
                
                console.log('📊 Toplu indirme sonucu:', response);
                
                if (response.success) {
                    const { successCount, errorCount, total } = response.summary;
                    utils.showToast(`📦 Toplu indirme tamamlandı! ${successCount}/${total} başarılı`, 'success');
                    utils.playSound('success');
                    
                    if (successCount > 0) {
                        elements.batchUrls.value = '';
                        setTimeout(updateUI, 1000);
                    }
                } else {
                    utils.showToast(`❌ Toplu indirme hatası: ${response.error}`, 'error');
                }
            } catch (error) {
                console.error('Toplu indirme hatası:', error);
                utils.showToast(`❌ Toplu indirme hatası: ${error.message}`, 'error');
            } finally {
                elements.batchDownloadBtn.textContent = '📦 Toplu İndirme Başlat';
                elements.batchDownloadBtn.disabled = false;
            }
        },
        
        scheduleDownload: async () => {
            const url = elements.scheduledUrl?.value?.trim();
            const filename = elements.scheduledFilename?.value?.trim();
            const scheduleTime = elements.scheduleTime?.value;
            
            if (!url) {
                utils.showToast('Lütfen bir URL girin!', 'warning');
                return;
            }
            
            if (!scheduleTime) {
                utils.showToast('Lütfen bir tarih ve saat seçin!', 'warning');
                return;
            }
            
            try {
                new URL(url);
            } catch {
                utils.showToast('Geçersiz URL formatı!', 'error');
                return;
            }
            
            const scheduleDate = new Date(scheduleTime);
            const now = new Date();
            
            if (scheduleDate <= now) {
                utils.showToast('Zamanlama tarihi gelecekte olmalıdır!', 'warning');
                return;
            }
            
            try {
                console.log('⏰ Zamanlanmış indirme ayarlanıyor:', url, scheduleTime);
                
                const response = await utils.sendMessage('scheduleDownload', {
                    url: url,
                    filename: filename || url.split('/').pop(),
                    scheduleTime: scheduleTime
                });
                
                if (response.success) {
                    utils.showToast(`⏰ İndirme zamanlandı! ${response.message}`, 'success');
                    
                    if (elements.scheduledUrl) elements.scheduledUrl.value = '';
                    if (elements.scheduledFilename) elements.scheduledFilename.value = '';
                    if (elements.scheduleTime) elements.scheduleTime.value = '';
                    
                    toolsManager.updateScheduledList();
                } else {
                    utils.showToast(`❌ Zamanlama hatası: ${response.error}`, 'error');
                }
            } catch (error) {
                console.error('Zamanlama hatası:', error);
                utils.showToast(`❌ Zamanlama hatası: ${error.message}`, 'error');
            }
        },
        
        updateScheduledList: async () => {
            try {
                const scheduled = await utils.sendMessage('getScheduledDownloads');
                if (elements.scheduledDownloadsList) {
                    if (!scheduled || scheduled.length === 0) {
                        elements.scheduledDownloadsList.innerHTML = '<div class="empty-message">📅 Zamanlanmış indirme yok</div>';
                        return;
                    }
                    
                    elements.scheduledDownloadsList.innerHTML = scheduled.map(item => `
                        <div class="scheduled-item" data-id="${item.id}">
                            <div class="scheduled-info">
                                <div class="scheduled-filename">${item.filename}</div>
                                <div class="scheduled-time">⏰ ${utils.formatDate(item.scheduleTime)}</div>
                                <div class="scheduled-status status-${item.status}">${item.status}</div>
                            </div>
                            <div class="scheduled-actions">
                                ${item.status === 'scheduled' ? `
                                    <button class="btn btn-danger btn-small" onclick="toolsManager.cancelScheduled('${item.id}')">❌ İptal</button>
                                ` : ''}
                            </div>
                        </div>
                    `).join('');
                }
            } catch (error) {
                console.error('Zamanlanmış indirme listesi hatası:', error);
            }
        },
        
        cancelScheduled: async (scheduleId) => {
            try {
                const response = await utils.sendMessage('cancelScheduledDownload', { scheduleId });
                if (response.success) {
                    utils.showToast('⏰ Zamanlanmış indirme iptal edildi', 'success');
                    toolsManager.updateScheduledList();
                } else {
                    utils.showToast('❌ İptal işlemi başarısız', 'error');
                }
            } catch (error) {
                utils.showToast(`❌ İptal hatası: ${error.message}`, 'error');
            }
        },
        
        generateQR: async () => {
            const qrUrl = document.getElementById('qr-url')?.value?.trim();
            if (!qrUrl) {
                utils.showToast('Lütfen bir URL girin!', 'warning');
                return;
            }
            
            try {
                new URL(qrUrl);
            } catch {
                utils.showToast('Geçersiz URL formatı!', 'error');
                return;
            }
            
            const qrDisplay = document.getElementById('qr-code-display');
            if (qrDisplay && typeof QRCode !== 'undefined') {
                qrDisplay.innerHTML = '';
                QRCode.toCanvas(qrDisplay, qrUrl, {
                    width: 200,
                    height: 200,
                    margin: 2
                }, (error) => {
                    if (error) {
                        utils.showToast('QR kod oluşturulamadı', 'error');
                    } else {
                        utils.showToast('📱 QR kod oluşturuldu!', 'success');
                    }
                });
            }
        },
        
        harvestLinks: async () => {
            const harvestUrl = document.getElementById('harvest-url')?.value?.trim();
            if (!harvestUrl) {
                utils.showToast('Lütfen bir sayfa URL\'si girin!', 'warning');
                return;
            }
            
            try {
                new URL(harvestUrl);
            } catch {
                utils.showToast('Geçersiz URL formatı!', 'error');
                return;
            }
            
            const options = {
                images: document.getElementById('harvest-images')?.checked || false,
                videos: document.getElementById('harvest-videos')?.checked || false,
                documents: document.getElementById('harvest-documents')?.checked || false,
                archives: document.getElementById('harvest-archives')?.checked || false
            };
            
            try {
                const response = await utils.sendMessage('harvestLinks', {
                    url: harvestUrl,
                    options: options
                });
                
                const harvestedLinks = document.getElementById('harvested-links');
                if (harvestedLinks && response.success && response.links) {
                    harvestedLinks.innerHTML = response.links.map(link => `
                        <div class="harvested-link">
                            <span class="link-icon">${utils.getCategoryIcon(link.category)}</span>
                            <span class="link-url">${link.url}</span>
                            <button class="btn btn-small" onclick="toolsManager.downloadHarvestedLink('${link.url}')">📥 İndir</button>
                        </div>
                    `).join('');
                    
                    utils.showToast(`🔗 ${response.links.length} link bulundu!`, 'success');
                } else {
                    utils.showToast('❌ Link toplama başarısız', 'error');
                }
            } catch (error) {
                utils.showToast(`❌ Link toplama hatası: ${error.message}`, 'error');
            }
        },
        
        downloadHarvestedLink: async (url) => {
            try {
                const response = await utils.sendMessage('startDownload', { url });
                if (response.success) {
                    utils.showToast('📥 İndirme başlatıldı!', 'success');
                } else {
                    utils.showToast('❌ İndirme başlatılamadı', 'error');
                }
            } catch (error) {
                utils.showToast(`❌ İndirme hatası: ${error.message}`, 'error');
            }
        },
        
        advancedSearch: async () => {
            const query = document.getElementById('search-query')?.value?.trim();
            const category = document.getElementById('search-category')?.value;
            const dateFrom = document.getElementById('search-date-from')?.value;
            const dateTo = document.getElementById('search-date-to')?.value;
            
            if (!query) {
                utils.showToast('Lütfen bir arama terimi girin!', 'warning');
                return;
            }
            
            try {
                const response = await utils.sendMessage('searchDownloads', {
                    query: query,
                    category: category,
                    dateFrom: dateFrom,
                    dateTo: dateTo
                });
                
                const searchResults = document.getElementById('search-results');
                if (searchResults && response.success && response.results) {
                    searchResults.innerHTML = response.results.map(item => `
                        <div class="search-result">
                            <span class="result-icon">${utils.getCategoryIcon(item.category)}</span>
                            <div class="result-info">
                                <div class="result-filename">${item.filename}</div>
                                <div class="result-meta">${utils.formatBytes(item.totalBytes)} - ${utils.formatDate(item.startTime)}</div>
                            </div>
                            <div class="result-actions">
                                <button class="btn btn-small" onclick="downloadManager.showDownload(${item.id})">👁️ Göster</button>
                            </div>
                        </div>
                    `).join('');
                    
                    utils.showToast(`🔍 ${response.results.length} sonuç bulundu!`, 'success');
                } else {
                    searchResults.innerHTML = '<div class="empty-message">🔍 Sonuç bulunamadı</div>';
                }
            } catch (error) {
                utils.showToast(`❌ Arama hatası: ${error.message}`, 'error');
            }
        }
    };
    
    // 📊 Analytics Management
    const analyticsManager = {
        init: () => {
            // Export buttons
            const exportJsonBtn = document.getElementById('export-json-btn');
            const exportCsvBtn = document.getElementById('export-csv-btn');
            const exportFullBtn = document.getElementById('export-full-btn');
            
            if (exportJsonBtn) {
                exportJsonBtn.addEventListener('click', () => analyticsManager.exportData('json'));
            }
            if (exportCsvBtn) {
                exportCsvBtn.addEventListener('click', () => analyticsManager.exportData('csv'));
            }
            if (exportFullBtn) {
                exportFullBtn.addEventListener('click', () => analyticsManager.exportData('json', true));
            }
        },
        
        updateStats: async () => {
            try {
                const analyticsData = await utils.sendMessage('getAnalytics');
                if (analyticsData) {
                    analytics = analyticsData;
                    
                    // Update summary stats
                    if (elements.totalDownloadsStat) {
                        elements.totalDownloadsStat.textContent = analytics.totalDownloads || 0;
                    }
                    if (elements.totalSizeStat) {
                        elements.totalSizeStat.textContent = utils.formatBytes(analytics.totalBytes || 0);
                    }
                    if (elements.avgSpeedStat) {
                        elements.avgSpeedStat.textContent = utils.formatSpeed(analytics.averageSpeed || 0);
                    }
                    if (elements.successRateStat) {
                        elements.successRateStat.textContent = `${analytics.successRate || 0}%`;
                    }
                    
                    // Update category list
                    analyticsManager.updateCategoryList();
                }
            } catch (error) {
                console.error('Analytics güncelleme hatası:', error);
            }
        },
        
        updateCategoryList: () => {
            if (!elements.categoryList || !analytics.categoryStats) return;
            
            const categoryEntries = Object.entries(analytics.categoryStats);
            if (categoryEntries.length === 0) {
                elements.categoryList.innerHTML = '<div class="empty-categories">📂 Henüz kategori verisi yok</div>';
                return;
            }
            
            elements.categoryList.innerHTML = categoryEntries
                .sort((a, b) => b[1].downloads - a[1].downloads)
                .map(([category, stats]) => `
                    <div class="category-item">
                        <span class="category-icon">${utils.getCategoryIcon(category)}</span>
                        <div class="category-info">
                            <div class="category-name">${category}</div>
                            <div class="category-stats">${stats.downloads} indirme - ${utils.formatBytes(stats.bytes)}</div>
                        </div>
                    </div>
                `).join('');
        },
        
        updateCharts: () => {
            if (typeof Chart === 'undefined') {
                console.warn('Chart.js yüklenmedi');
                return;
            }
            
            analyticsManager.updateDailyChart();
            analyticsManager.updateHourlyChart();
            analyticsManager.updateCategoryChart();
        },
        
        updateDailyChart: () => {
            if (!elements.dailyChart || !analytics.dailyStats) return;
            
            const ctx = elements.dailyChart.getContext('2d');
            const dailyData = analytics.dailyStats;
            
            // Son 7 günün verilerini hazırla
            const labels = [];
            const data = [];
            
            for (let i = 6; i >= 0; i--) {
                const date = new Date();
                date.setDate(date.getDate() - i);
                const dateStr = date.toISOString().slice(0, 10);
                
                labels.push(date.toLocaleDateString('tr-TR', { weekday: 'short', day: 'numeric' }));
                data.push(dailyData[dateStr]?.completed || 0);
            }
            
            if (window.dailyChart) {
                window.dailyChart.destroy();
            }
            
            window.dailyChart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: labels,
                    datasets: [{
                        label: 'Tamamlanan İndirmeler',
                        data: data,
                        backgroundColor: 'rgba(75, 192, 192, 0.2)',
                        borderColor: 'rgba(75, 192, 192, 1)',
                        borderWidth: 2,
                        tension: 0.4,
                        fill: true
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: false
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: {
                                stepSize: 1
                            }
                        }
                    }
                }
            });
        },
        
        updateHourlyChart: () => {
            if (!elements.hourlyChart || !analytics.hourlyStats) return;
            
            const ctx = elements.hourlyChart.getContext('2d');
            
            // 24 saatlik veri hazırla
            const labels = [];
            const data = [];
            
            for (let hour = 0; hour < 24; hour++) {
                labels.push(`${hour.toString().padStart(2, '0')}:00`);
                
                // Bugünkü saat verisi
                const today = new Date().toISOString().slice(0, 10);
                const hourKey = `${today}-${hour}`;
                data.push(analytics.hourlyStats[hourKey]?.downloads || 0);
            }
            
            if (window.hourlyChart) {
                window.hourlyChart.destroy();
            }
            
            window.hourlyChart = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: labels,
                    datasets: [{
                        label: 'İndirme Sayısı',
                        data: data,
                        backgroundColor: 'rgba(54, 162, 235, 0.6)',
                        borderColor: 'rgba(54, 162, 235, 1)',
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: false
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: {
                                stepSize: 1
                            }
                        }
                    }
                }
            });
        },
        
        updateCategoryChart: () => {
            if (!elements.categoryChart || !analytics.categoryStats) return;
            
            const ctx = elements.categoryChart.getContext('2d');
            const categoryData = analytics.categoryStats;
            
            const labels = [];
            const data = [];
            const colors = [
                '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0',
                '#9966FF', '#FF9F40', '#FF6384', '#C9CBCF'
            ];
            
            Object.entries(categoryData).forEach(([category, stats], index) => {
                labels.push(category);
                data.push(stats.downloads);
            });
            
            if (window.categoryChart) {
                window.categoryChart.destroy();
            }
            
            window.categoryChart = new Chart(ctx, {
                type: 'doughnut',
                data: {
                    labels: labels,
                    datasets: [{
                        data: data,
                        backgroundColor: colors.slice(0, labels.length),
                        borderWidth: 2
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'bottom'
                        }
                    }
                }
            });
        },
        
        exportData: async (format, includeAll = false) => {
            try {
                const response = await utils.sendMessage('exportData', {
                    format: format,
                    includeHistory: true,
                    includeAnalytics: includeAll
                });
                
                if (response.success) {
                    utils.showToast(`📤 ${format.toUpperCase()} export başlatıldı!`, 'success');
                } else {
                    utils.showToast(`❌ Export hatası: ${response.error}`, 'error');
                }
            } catch (error) {
                utils.showToast(`❌ Export hatası: ${error.message}`, 'error');
            }
        }
    };
    
    // 🛡️ Security Management
    const securityManager = {
        init: () => {
            // Blacklist
            if (elements.addBlacklistBtn) {
                elements.addBlacklistBtn.addEventListener('click', securityManager.addToBlacklist);
            }
            
            // Whitelist
            if (elements.addWhitelistBtn) {
                elements.addWhitelistBtn.addEventListener('click', securityManager.addToWhitelist);
            }
            
            // Security settings
            const securityCheckboxes = document.querySelectorAll('#security-tab input[type="checkbox"]');
            securityCheckboxes.forEach(checkbox => {
                checkbox.addEventListener('change', securityManager.updateSecuritySettings);
            });
        },
        
        loadLists: async () => {
            try {
                const [blacklist, whitelist] = await Promise.all([
                    utils.sendMessage('getBlacklist'),
                    utils.sendMessage('getWhitelist')
                ]);
                
                securityManager.renderBlacklist(blacklist);
                securityManager.renderWhitelist(whitelist);
            } catch (error) {
                console.error('Güvenlik listeleri yükleme hatası:', error);
            }
        },
        
        renderBlacklist: (domains) => {
            if (!elements.blacklistDomains) return;
            
            if (!domains || domains.length === 0) {
                elements.blacklistDomains.innerHTML = '<div class="empty-message">🚫 Yasaklı domain yok</div>';
                return;
            }
            
            elements.blacklistDomains.innerHTML = domains.map(domain => `
                <div class="domain-item">
                    <span class="domain-name">🚫 ${domain}</span>
                    <button class="btn btn-danger btn-small" onclick="securityManager.removeFromBlacklist('${domain}')">❌</button>
                </div>
            `).join('');
        },
        
        renderWhitelist: (domains) => {
            if (!elements.whitelistDomains) return;
            
            if (!domains || domains.length === 0) {
                elements.whitelistDomains.innerHTML = '<div class="empty-message">✅ İzin verilen domain yok</div>';
                return;
            }
            
            elements.whitelistDomains.innerHTML = domains.map(domain => `
                <div class="domain-item">
                    <span class="domain-name">✅ ${domain}</span>
                    <button class="btn btn-danger btn-small" onclick="securityManager.removeFromWhitelist('${domain}')">❌</button>
                </div>
            `).join('');
        },
        
        addToBlacklist: async () => {
            const domain = elements.blacklistDomain?.value?.trim();
            if (!domain) {
                utils.showToast('Lütfen bir domain adı girin!', 'warning');
                return;
            }
            
            try {
                const response = await utils.sendMessage('addToBlacklist', { domain });
                if (response.success) {
                    utils.showToast(`🚫 ${domain} yasaklı listeye eklendi`, 'success');
                    elements.blacklistDomain.value = '';
                    securityManager.loadLists();
                } else {
                    utils.showToast('❌ Blacklist ekleme başarısız', 'error');
                }
            } catch (error) {
                utils.showToast(`❌ Blacklist hatası: ${error.message}`, 'error');
            }
        },
        
        removeFromBlacklist: async (domain) => {
            try {
                const response = await utils.sendMessage('removeFromBlacklist', { domain });
                if (response.success) {
                    utils.showToast(`✅ ${domain} yasaklı listeden çıkarıldı`, 'success');
                    securityManager.loadLists();
                } else {
                    utils.showToast('❌ Blacklist çıkarma başarısız', 'error');
                }
            } catch (error) {
                utils.showToast(`❌ Blacklist hatası: ${error.message}`, 'error');
            }
        },
        
        addToWhitelist: async () => {
            const domain = elements.whitelistDomain?.value?.trim();
            if (!domain) {
                utils.showToast('Lütfen bir domain adı girin!', 'warning');
                return;
            }
            
            try {
                const response = await utils.sendMessage('addToWhitelist', { domain });
                if (response.success) {
                    utils.showToast(`✅ ${domain} izin verilen listeye eklendi`, 'success');
                    elements.whitelistDomain.value = '';
                    securityManager.loadLists();
                } else {
                    utils.showToast('❌ Whitelist ekleme başarısız', 'error');
                }
            } catch (error) {
                utils.showToast(`❌ Whitelist hatası: ${error.message}`, 'error');
            }
        },
        
        removeFromWhitelist: async (domain) => {
            try {
                const response = await utils.sendMessage('removeFromWhitelist', { domain });
                if (response.success) {
                    utils.showToast(`❌ ${domain} izin verilen listeden çıkarıldı`, 'success');
                    securityManager.loadLists();
                } else {
                    utils.showToast('❌ Whitelist çıkarma başarısız', 'error');
                }
            } catch (error) {
                utils.showToast(`❌ Whitelist hatası: ${error.message}`, 'error');
            }
        },
        
        updateSecuritySettings: async () => {
            const settings = {
                security: {
                    blacklistEnabled: document.getElementById('enable-blacklist')?.checked || false,
                    whitelistEnabled: document.getElementById('enable-whitelist')?.checked || false,
                    duplicateDetection: document.getElementById('enable-duplicate-detection')?.checked || false,
                    virusScanning: document.getElementById('enable-virus-scan')?.checked || false,
                    hashVerification: document.getElementById('enable-hash-verification')?.checked || false,
                    privacyMode: document.getElementById('enable-privacy-mode')?.checked || false
                }
            };
            
            try {
                await utils.sendMessage('updateSettings', { settings });
                utils.showToast('🛡️ Güvenlik ayarları güncellendi', 'success');
            } catch (error) {
                utils.showToast(`❌ Ayar güncelleme hatası: ${error.message}`, 'error');
            }
        }
    };
    
    // 📊 Quick Stats Update
    const updateQuickStats = () => {
        const active = downloadsList.filter(d => d.state === 'in_progress').length;
        const completed = downloadsList.filter(d => d.state === 'complete').length;
        const totalSize = downloadsList
            .filter(d => d.state === 'complete')
            .reduce((sum, item) => sum + (item.totalBytes || 0), 0);
        
        if (elements.activeCount) elements.activeCount.textContent = active;
        if (elements.completedCount) elements.completedCount.textContent = completed;
        if (elements.totalSize) elements.totalSize.textContent = utils.formatBytes(totalSize);
        
        // Header stats
        if (elements.downloadStats) {
            elements.downloadStats.textContent = `📥 ${active} aktif | ✅ ${completed} tamamlanan | 📊 ${downloadsList.length} toplam`;
        }
    };
    
    // 🔄 Main Update Function
    const updateUI = async () => {
        try {
            console.log('🔄 UI güncelleniyor...');
            
            // Downloads listesini al
            const downloads = await utils.sendMessage('getDownloads');
            console.log('📥 Alınan indirmeler:', downloads?.length || 0);
            
            downloadsList = Array.isArray(downloads) ? downloads : [];
            
            // UI'ları güncelle
            downloadManager.renderFiltered();
            updateQuickStats();
            analyticsManager.updateStats();
            
            // Scheduled count güncelle
            if (elements.scheduledCount) {
                const scheduled = await utils.sendMessage('getScheduledDownloads');
                const activeScheduled = scheduled?.filter(s => s.status === 'scheduled').length || 0;
                elements.scheduledCount.textContent = activeScheduled;
            }
            
        } catch (error) {
            console.error('UI güncelleme hatası:', error);
            if (elements.downloadList) {
                elements.downloadList.innerHTML = '<div class="error-message">❌ Veri yüklenemedi</div>';
            }
        }
    };
    
    // 🎮 Event Listeners
    document.addEventListener('click', async (e) => {
        const target = e.target;
        if (!target.classList.contains('btn-control')) return;
        
        const downloadId = parseInt(target.dataset.id);
        let action = '';
        
        if (target.classList.contains('pause')) action = 'pause';
        else if (target.classList.contains('resume')) action = 'resume';
        else if (target.classList.contains('cancel')) action = 'cancel';
        else if (target.classList.contains('retry')) action = 'retry';
        else if (target.classList.contains('show')) action = 'show';
        else if (target.classList.contains('copy')) {
            const item = downloadsList.find(d => d.id === downloadId);
            if (item && item.url) {
                try {
                    await navigator.clipboard.writeText(item.url);
                    target.textContent = '✅';
                    setTimeout(() => {
                        target.textContent = '📋';
                    }, 2000);
                    utils.showToast('📋 URL kopyalandı!', 'success');
                } catch (error) {
                    utils.showToast('❌ Kopyalama başarısız', 'error');
                }
            }
            return;
        }
        
        if (action) {
            try {
                const response = await utils.sendMessage(action, { downloadId });
                if (response.success) {
                    utils.showToast(`✅ ${action} işlemi başarılı`, 'success');
                } else {
                    utils.showToast(`❌ ${action} işlemi başarısız`, 'error');
                }
                setTimeout(updateUI, 300);
            } catch (error) {
                utils.showToast(`❌ ${action} hatası: ${error.message}`, 'error');
            }
        }
    });
    
    // Priority değişiklikleri
    document.addEventListener('change', async (e) => {
        if (e.target.classList.contains('priority-select')) {
            const downloadId = parseInt(e.target.dataset.id);
            const priority = e.target.value;
            
            try {
                const response = await utils.sendMessage('setPriority', { downloadId, priority });
                if (response.success) {
                    utils.showToast(`⚡ Öncelik ${priority} olarak ayarlandı`, 'success');
                } else {
                    utils.showToast('❌ Öncelik ayarlama başarısız', 'error');
                }
            } catch (error) {
                utils.showToast(`❌ Öncelik hatası: ${error.message}`, 'error');
            }
        }
    });
    
    // 🚀 Initialize Everything
    const initialize = async () => {
        console.log('🚀 Popup başlatılıyor...');
        
        // Initialize managers
        toolsManager.init();
        analyticsManager.init();
        securityManager.init();
        
        // Load initial data
        await updateUI();
        
        // Set up refresh interval
        refreshInterval = setInterval(updateUI, 3000);
        
        // Cleanup on unload
        window.addEventListener('unload', () => {
            if (refreshInterval) {
                clearInterval(refreshInterval);
            }
        });
        
        console.log('✅ Popup tamamen başlatıldı!');
    };
    
    // Expose functions to global scope
    window.toolsManager = toolsManager;
    window.securityManager = securityManager;
    window.analyticsManager = analyticsManager;
    
    // Start the app
    initialize();
    
    console.log('🎉 Gelişmiş İndirme Yöneticisi V3.0 ULTIMATE hazır!');