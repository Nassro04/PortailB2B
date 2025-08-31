// Client Portal Application - Clean Version
class ClientPortalApp {
    constructor() {
        this.currentUser = null;
        this.currentPage = 'login';
        this.msalInstance = null;
        this.isDemo = false;
        this.navigationHistory = ['dashboard'];
        this.notifications = [];
        this.apiBaseUrl = '../backend/api';
        
        // MSAL Configuration - Azure B2C Primary
        const redirectUri = this.getRedirectUri();
            
        this.msalConfig = {
            auth: {
                clientId: 'ecc6b8c7-6380-406c-bcd7-640b20933fde',
                authority: 'https://toolconsultingb2c.b2clogin.com/toolconsultingb2c.onmicrosoft.com/B2C_1_signupsignin1',
                redirectUri: redirectUri,
                knownAuthorities: ['toolconsultingb2c.b2clogin.com'],
                postLogoutRedirectUri: redirectUri
            },
            cache: {
                cacheLocation: 'localStorage',
                storeAuthStateInCookie: true
            },
            system: {
                loggerOptions: {
                    loggerCallback: (level, message, containsPii) => {
                        if (containsPii) return;
                        console.log(`MSAL [${level}]: ${message}`);
                    },
                    piiLoggingEnabled: false,
                    logLevel: 'Info'
                }
            }
        };
        
        this.init();
    }

    getRedirectUri() {
        // Determine correct redirect URI based on environment
        const currentUrl = window.location.href;
        
        if (currentUrl.includes('localhost') || currentUrl.includes('127.0.0.1')) {
            return 'http://localhost/portailclient/frontend/';
        }
        
        // Fallback for file protocol or other cases
        return 'http://localhost/portailclient/frontend/';
    }

    init() {
        console.log('🚀 Initializing Client Portal App...');
        
        // Force hide loading screen immediately
        this.hideLoadingScreen();
        
        // Check demo mode first and exit early if demo
        if (this.checkDemoMode()) {
            return;
        }
        
        this.initializeMSAL();
        this.setupEventListeners();
        this.setupNotifications();
        this.checkAuthState();
    }

    checkDemoMode() {
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get('demo') === 'true') {
            this.isDemo = true;
            console.log('🎭 Demo mode enabled');
            // Immediately activate demo mode to bypass loading
            this.activateDemoMode();
            return true;
        }
        
        // Check for demo token in localStorage
        const token = localStorage.getItem('authToken');
        if (token && token.startsWith('demo-token')) {
            this.isDemo = true;
            console.log('🎭 Demo mode from stored token');
            this.activateDemoMode();
            return true;
        }
        
        return false;
    }

    initializeMSAL() {
        this.initMSAL();
    }

    // Navigation history management
    goBack() {
        if (this.navigationHistory.length > 1) {
            this.navigationHistory.pop(); // Remove current page
            const previousPage = this.navigationHistory[this.navigationHistory.length - 1];
            this.navigateToPage(previousPage);
        } else {
            this.showDashboard();
        }
    }

    // Notification system
    setupNotifications() {
        console.log('🔔 Setting up notifications...');
        
        const notificationBtn = document.getElementById('notification-btn');
        const notificationDropdown = document.getElementById('notification-dropdown');
        const markAllRead = document.getElementById('mark-all-read');
        
        if (notificationBtn && notificationDropdown) {
            notificationBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                notificationDropdown.classList.toggle('show');
                if (notificationDropdown.classList.contains('show')) {
                    this.loadNotifications();
                }
            });
            
            // Close dropdown when clicking outside
            document.addEventListener('click', () => {
                notificationDropdown.classList.remove('show');
            });
            
            notificationDropdown.addEventListener('click', (e) => {
                e.stopPropagation();
            });
        }
        
        if (markAllRead) {
            markAllRead.addEventListener('click', () => {
                this.markAllNotificationsRead();
            });
        }
        
        // Load initial notifications
        this.loadNotifications();
    }

    loadNotifications() {
        const notificationList = document.getElementById('notification-list');
        if (!notificationList) return;
        
        // Demo notifications
        const notifications = [
            {
                id: 1,
                type: 'order',
                title: 'Commande confirmée',
                message: 'Votre commande #CMD-2024-001 a été confirmée',
                time: '2 min',
                unread: true
            },
            {
                id: 2,
                type: 'payment',
                title: 'Paiement reçu',
                message: 'Paiement de 1,250.00€ reçu pour la facture #FAC-2024-015',
                time: '1h',
                unread: true
            },
            {
                id: 3,
                type: 'support',
                title: 'Ticket mis à jour',
                message: 'Votre ticket #SUP-001 a été mis à jour',
                time: '3h',
                unread: false
            },
            {
                id: 4,
                type: 'system',
                title: 'Maintenance programmée',
                message: 'Maintenance du système prévue dimanche 2h-4h',
                time: '1j',
                unread: false
            }
        ];
        
        notificationList.innerHTML = notifications.map(notification => `
            <div class="notification-item ${notification.unread ? 'unread' : ''}" data-id="${notification.id}">
                <div class="notification-content">
                    <div class="notification-icon ${notification.type}">
                        <i class="fas fa-${this.getNotificationIcon(notification.type)}"></i>
                    </div>
                    <div class="notification-text">
                        <div class="notification-title">${notification.title}</div>
                        <div class="notification-message">${notification.message}</div>
                        <div class="notification-time">il y a ${notification.time}</div>
                    </div>
                </div>
            </div>
        `).join('');
        
        // Update badge count
        const unreadCount = notifications.filter(n => n.unread).length;
        const badge = document.querySelector('.notification-badge');
        if (badge) {
            badge.textContent = unreadCount;
            badge.style.display = unreadCount > 0 ? 'flex' : 'none';
        }
    }

    getNotificationIcon(type) {
        const icons = {
            order: 'shopping-cart',
            payment: 'credit-card',
            support: 'headset',
            system: 'cog'
        };
        return icons[type] || 'bell';
    }

    markAllNotificationsRead() {
        const unreadItems = document.querySelectorAll('.notification-item.unread');
        unreadItems.forEach(item => item.classList.remove('unread'));
        
        const badge = document.querySelector('.notification-badge');
        if (badge) {
            badge.style.display = 'none';
        }
        
        this.showToast('Toutes les notifications ont été marquées comme lues', 'success');
    }

    // Demo mode - bypass authentication for testing
    activateDemoMode() {
        console.log('🎭 Activating demo mode...');
        
        // Hide loading screen first
        this.hideLoadingScreen();
        
        // Set demo flag
        this.isDemo = true;
        
        // Set demo user
        this.currentUser = {
            id: 'demo-user',
            email: 'demo@toolconsulting.com',
            name: 'Utilisateur Démo',
            customer_id: 'DEMO001',
            status: 'active'
        };
        
        // Store demo token
        localStorage.setItem('authToken', 'demo-token-' + Date.now());
        
        // Show dashboard with demo data
        this.showDashboard();
        
        // Load all demo data
        this.loadAllDemoData();
        
        // Add demo mode indicator
        this.addDemoModeIndicator();
        
        // Setup all demo functionalities
        this.setupDemoFunctionalities();
    }

    addDemoModeIndicator() {
        const indicator = document.createElement('div');
        indicator.id = 'demo-indicator';
        indicator.innerHTML = `
            <div style="
                position: fixed; 
                top: 10px; 
                right: 10px; 
                background: #ff6b35; 
                color: white; 
                padding: 8px 16px; 
                border-radius: 20px; 
                font-size: 12px; 
                font-weight: bold; 
                z-index: 9999;
                box-shadow: 0 2px 10px rgba(0,0,0,0.2);
            ">
                🎭 MODE DÉMO
            </div>
        `;
        document.body.appendChild(indicator);
    }

    loadAllDemoData() {
        console.log('📊 Loading complete demo data...');
        
        // Demo stats
        this.updateStatsDisplay({
            orders: 15,
            quotes: 8,
            payments: 12450,
            notifications: 5
        });
        
        // Demo activities
        this.updateActivitiesDisplay([
            { type: 'order', description: 'Commande CMD-2024-015 créée', date: '2024-01-20' },
            { type: 'quote', description: 'Devis DEV-2024-008 approuvé', date: '2024-01-19' },
            { type: 'payment', description: 'Paiement de 2,450€ reçu', date: '2024-01-18' },
            { type: 'support', description: 'Ticket SUP-2024-003 résolu', date: '2024-01-17' }
        ]);
        
        // Demo announcements
        this.updateAnnouncementsDisplay([
            { 
                title: 'Nouvelle gamme de produits', 
                content: 'Découvrez notre nouvelle collection printemps-été 2024.', 
                priority: 'high',
                date: '2024-01-15'
            },
            { 
                title: 'Maintenance programmée', 
                content: 'Le portail sera indisponible le dimanche 28/01 de 2h à 4h.', 
                priority: 'normal',
                date: '2024-01-10'
            }
        ]);
        
        // Load demo data for all pages
        this.loadDemoOrders();
        this.loadDemoQuotes();
        this.loadDemoCatalog();
        this.loadDemoPayments();
        this.loadDemoSupport();
        this.loadDemoProfile();
    }

    setupDemoFunctionalities() {
        console.log('⚙️ Setting up demo functionalities...');
        
        // Make all buttons and forms functional in demo mode
        this.setupDemoInteractions();
    }

    setupDemoInteractions() {
        // Demo form submissions
        document.addEventListener('submit', (e) => {
            if (this.isDemo) {
                e.preventDefault();
                const form = e.target;
                const formType = form.id || form.className;
                this.handleDemoFormSubmission(formType, form);
            }
        });
        
        // Demo button clicks
        document.addEventListener('click', (e) => {
            if (this.isDemo && e.target.matches('.demo-action-btn, .btn-primary, .btn-secondary')) {
                const action = e.target.getAttribute('data-action') || e.target.textContent;
                this.handleDemoAction(action, e.target);
            }
        });
    }

    handleDemoFormSubmission(formType, form) {
        console.log(`📝 Demo form submission: ${formType}`);
        
        // Simulate form processing
        const submitBtn = form.querySelector('button[type="submit"]');
        if (submitBtn) {
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Traitement...';
            submitBtn.disabled = true;
            
            setTimeout(() => {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
                this.showToast('Formulaire soumis avec succès (Mode Démo)', 'success');
                
                // Reset form
                form.reset();
            }, 1500);
        }
    }

    handleDemoAction(action, button) {
        console.log(`🎯 Demo action: ${action}`);
        
        // Show feedback for demo actions
        this.showToast(`Action "${action}" exécutée (Mode Démo)`, 'info');
    }

    loadDemoOrders() {
        const ordersContent = document.getElementById('orders-content');
        if (ordersContent) {
            // Add demo orders data
            const ordersList = ordersContent.querySelector('.orders-list, .content-body');
            if (ordersList) {
                ordersList.innerHTML = `
                    <div class="demo-orders">
                        <div class="order-item">
                            <div class="order-header">
                                <h4>Commande #CMD-2024-015</h4>
                                <span class="status confirmed">Confirmée</span>
                            </div>
                            <div class="order-details">
                                <p>Date: 20/01/2024 | Total: 2,450.00€</p>
                                <p>3 articles | Livraison prévue: 25/01/2024</p>
                            </div>
                        </div>
                        <div class="order-item">
                            <div class="order-header">
                                <h4>Commande #CMD-2024-012</h4>
                                <span class="status shipped">Expédiée</span>
                            </div>
                            <div class="order-details">
                                <p>Date: 15/01/2024 | Total: 1,890.00€</p>
                                <p>2 articles | Numéro de suivi: TR123456789</p>
                            </div>
                        </div>
                    </div>
                `;
            }
        }
    }

    loadDemoQuotes() {
        const quotesContent = document.getElementById('quotes-content');
        if (quotesContent) {
            const quotesList = quotesContent.querySelector('.quotes-list, .content-body');
            if (quotesList) {
                quotesList.innerHTML = `
                    <div class="demo-quotes">
                        <div class="quote-item">
                            <div class="quote-header">
                                <h4>Devis #DEV-2024-008</h4>
                                <span class="status approved">Approuvé</span>
                            </div>
                            <div class="quote-details">
                                <p>Date: 19/01/2024 | Montant: 3,200.00€</p>
                                <p>Valide jusqu'au: 19/02/2024</p>
                            </div>
                        </div>
                        <div class="quote-item">
                            <div class="quote-header">
                                <h4>Devis #DEV-2024-005</h4>
                                <span class="status pending">En attente</span>
                            </div>
                            <div class="quote-details">
                                <p>Date: 12/01/2024 | Montant: 1,750.00€</p>
                                <p>Valide jusqu'au: 12/02/2024</p>
                            </div>
                        </div>
                    </div>
                `;
            }
        }
    }

    loadDemoCatalog() {
        const catalogContent = document.getElementById('catalog-content');
        if (catalogContent) {
            const catalogGrid = catalogContent.querySelector('.catalog-grid, .content-body');
            if (catalogGrid) {
                catalogGrid.innerHTML = `
                    <div class="demo-catalog">
                        <div class="product-card">
                            <div class="product-image">
                                <i class="fas fa-box"></i>
                            </div>
                            <div class="product-info">
                                <h4>Produit Premium A</h4>
                                <p class="price">299.00€</p>
                                <button class="btn btn-primary demo-action-btn" data-action="Ajouter au panier">Ajouter au panier</button>
                            </div>
                        </div>
                        <div class="product-card">
                            <div class="product-image">
                                <i class="fas fa-cube"></i>
                            </div>
                            <div class="product-info">
                                <h4>Produit Standard B</h4>
                                <p class="price">199.00€</p>
                                <button class="btn btn-primary demo-action-btn" data-action="Ajouter au panier">Ajouter au panier</button>
                            </div>
                        </div>
                    </div>
                `;
            }
        }
    }

    loadDemoPayments() {
        const paymentsContent = document.getElementById('payments-content');
        if (paymentsContent) {
            const paymentsList = paymentsContent.querySelector('.payments-list, .content-body');
            if (paymentsList) {
                paymentsList.innerHTML = `
                    <div class="demo-payments">
                        <div class="payment-item">
                            <div class="payment-header">
                                <h4>Paiement #PAY-2024-023</h4>
                                <span class="status completed">Complété</span>
                            </div>
                            <div class="payment-details">
                                <p>Date: 18/01/2024 | Montant: 2,450.00€</p>
                                <p>Méthode: Carte bancaire | Facture: #FAC-2024-015</p>
                            </div>
                        </div>
                        <div class="payment-item">
                            <div class="payment-header">
                                <h4>Paiement #PAY-2024-019</h4>
                                <span class="status pending">En attente</span>
                            </div>
                            <div class="payment-details">
                                <p>Date: 15/01/2024 | Montant: 1,890.00€</p>
                                <p>Méthode: Virement | Facture: #FAC-2024-012</p>
                            </div>
                        </div>
                    </div>
                `;
            }
        }
    }

    loadDemoSupport() {
        const supportContent = document.getElementById('support-content');
        if (supportContent) {
            const ticketsList = supportContent.querySelector('.tickets-list, .content-body');
            if (ticketsList) {
                ticketsList.innerHTML = `
                    <div class="demo-support">
                        <div class="ticket-item">
                            <div class="ticket-header">
                                <h4>Ticket #SUP-2024-003</h4>
                                <span class="status resolved">Résolu</span>
                            </div>
                            <div class="ticket-details">
                                <p>Sujet: Problème de livraison</p>
                                <p>Date: 17/01/2024 | Priorité: Normale</p>
                            </div>
                        </div>
                        <div class="ticket-item">
                            <div class="ticket-header">
                                <h4>Ticket #SUP-2024-001</h4>
                                <span class="status open">Ouvert</span>
                            </div>
                            <div class="ticket-details">
                                <p>Sujet: Question sur facturation</p>
                                <p>Date: 10/01/2024 | Priorité: Haute</p>
                            </div>
                        </div>
                    </div>
                `;
            }
        }
    }

    loadDemoProfile() {
        const profileContent = document.getElementById('profile-content');
        if (profileContent) {
            const profileInfo = profileContent.querySelector('.profile-info, .content-body');
            if (profileInfo) {
                profileInfo.innerHTML = `
                    <div class="demo-profile">
                        <div class="profile-section">
                            <h3>Informations personnelles</h3>
                            <div class="profile-field">
                                <label>Nom complet:</label>
                                <span>Utilisateur Démo</span>
                            </div>
                            <div class="profile-field">
                                <label>Email:</label>
                                <span>demo@toolconsulting.com</span>
                            </div>
                            <div class="profile-field">
                                <label>ID Client:</label>
                                <span>DEMO001</span>
                            </div>
                        </div>
                        <div class="profile-section">
                            <h3>Préférences</h3>
                            <div class="profile-field">
                                <label>Langue:</label>
                                <span>Français</span>
                            </div>
                            <div class="profile-field">
                                <label>Notifications:</label>
                                <span>Activées</span>
                            </div>
                        </div>
                    </div>
                `;
            }
        }
    }

    updateStatsDisplay(stats) {
        console.log('📊 Updating stats display:', stats);
        
        // Try to update existing stats first
        const ordersCount = document.getElementById('orders-count');
        const quotesCount = document.getElementById('quotes-count');
        const paymentsAmount = document.getElementById('payments-amount');
        const notificationsCount = document.getElementById('notifications-count');
        
        if (ordersCount) ordersCount.textContent = stats.orders || 0;
        if (quotesCount) quotesCount.textContent = stats.quotes || 0;
        if (paymentsAmount) paymentsAmount.textContent = (stats.payments || 0).toLocaleString() + '€';
        if (notificationsCount) notificationsCount.textContent = stats.notifications || 0;
    }

    updateActivitiesDisplay(activities) {
        console.log('📋 Updating activities display:', activities);
        
        const activitiesList = document.getElementById('activities-list');
        if (!activitiesList) {
            console.warn('Activities list element not found');
            return;
        }
        
        activitiesList.innerHTML = activities.map(activity => `
            <div class="activity-item">
                <div class="activity-icon ${activity.type}">
                    <i class="fas fa-${activity.type === 'order' ? 'shopping-cart' : 
                                      activity.type === 'quote' ? 'file-invoice' : 
                                      activity.type === 'payment' ? 'euro-sign' : 'headset'}"></i>
                </div>
                <div class="activity-content">
                    <p>${activity.description}</p>
                    <span class="activity-date">${activity.date}</span>
                </div>
            </div>
        `).join('');
    }

    updateAnnouncementsDisplay(announcements) {
        console.log('📢 Updating announcements display:', announcements);
        
        const announcementsList = document.getElementById('announcements-list');
        if (!announcementsList) {
            console.warn('Announcements list element not found');
            return;
        }
        
        announcementsList.innerHTML = announcements.map(announcement => `
            <div class="announcement-item ${announcement.priority}">
                <div class="announcement-header">
                    <h4 class="announcement-title">${announcement.title}</h4>
                    <span class="announcement-date">${announcement.date}</span>
                </div>
                <div class="announcement-content">${announcement.content}</div>
            </div>
        `).join('');
    }

    showDashboard() {
        console.log('📊 Showing dashboard...');
        
        // Hide all pages
        this.hideAllPages();
        
        // Show dashboard content
        const dashboardContent = document.getElementById('dashboard-content');
        if (dashboardContent) {
            dashboardContent.style.display = 'block';
        }
        
        // Show modern dashboard page
        const dashboardPage = document.getElementById('dashboard-page');
        if (dashboardPage) {
            dashboardPage.style.display = 'block';
        }
        
        // Hide content sections container
        const contentSections = document.getElementById('content-sections');
        if (contentSections) {
            contentSections.style.display = 'none';
        }
        
        this.currentPage = 'dashboard';
        this.updateSidebarActiveState('dashboard');
    }

    showLoginPage() {
        console.log('🔐 Showing login page...');
        this.hideAllPages();
        
        const loginPage = document.getElementById('login-page');
        if (loginPage) {
            loginPage.style.display = 'flex';
        }
        this.currentPage = 'login';
    }

    hideLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            loadingScreen.style.display = 'none';
        }
    }

    hideAllPages() {
        // Hide login page
        const loginPage = document.getElementById('login-page');
        if (loginPage) {
            loginPage.style.display = 'none';
        }
        
        // Hide dashboard page
        const dashboardPage = document.getElementById('dashboard-page');
        if (dashboardPage) {
            dashboardPage.style.display = 'none';
        }
        
        // Hide dashboard content
        const dashboardContent = document.getElementById('dashboard-content');
        if (dashboardContent) {
            dashboardContent.style.display = 'none';
        }
        
        // Hide all content sections
        const contentSections = document.getElementById('content-sections');
        if (contentSections) {
            contentSections.style.display = 'none';
        }
        
        // Hide individual content sections
        const sections = document.querySelectorAll('#content-sections .content-section');
        sections.forEach(section => {
            section.style.display = 'none';
        });
    }

    // Navigation functionality - restored to dynamic content loading
    navigateToPage(page) {
        console.log(`📍 Navigating to: ${page}`);
        
        if (page === 'dashboard') {
            this.showDashboard();
            return;
        }
        
        // Navigate to separate HTML pages
        const pageUrls = {
            'orders': '../pages/orders.html',
            'quotes': '../pages/quotes.html',
            'catalog': '../pages/catalog.html',
            'payments': '../pages/payments.html',
            'support': '../pages/support.html',
            'profile': '../pages/profile.html'
        };
        
        if (pageUrls[page]) {
            if (this.isDemo) {
                window.location.href = pageUrls[page] + '?demo=true';
            } else {
                window.location.href = pageUrls[page];
            }
        } else {
            console.warn(`Page not found: ${page}`);
            this.showNotification(`Erreur: Page ${page} non trouvée`, 'error');
        }
    }

    loadPageData(page) {
        console.log(`📄 Loading data for page: ${page}`);
        
        // Load demo data for each page
        switch(page) {
            case 'orders':
                this.loadOrdersData();
                break;
            case 'quotes':
                this.loadQuotesData();
                break;
            case 'catalog':
                this.loadCatalogData();
                break;
            case 'payments':
                this.loadPaymentsData();
                break;
            case 'support':
                this.loadSupportData();
                break;
            case 'profile':
                this.loadProfileData();
                break;
        }
    }

    loadOrdersData() {
        const ordersList = document.getElementById('orders-list');
        if (ordersList) {
            ordersList.innerHTML = `
                <div class="orders-grid">
                    <div class="order-card">
                        <div class="order-header">
                            <div class="order-id">ORD-2024-001</div>
                            <span class="status confirmée">Confirmée</span>
                        </div>
                        <div class="order-details">
                            <div class="detail-item">
                                <i class="fas fa-calendar"></i>
                                <span>15 Jan 2024</span>
                            </div>
                            <div class="detail-item">
                                <i class="fas fa-euro-sign"></i>
                                <span>2,450.00€</span>
                            </div>
                            <div class="detail-item">
                                <i class="fas fa-box"></i>
                                <span>3 articles</span>
                            </div>
                        </div>
                        <div class="order-actions">
                            <button class="btn btn-outline">
                                <i class="fas fa-eye"></i>
                                Voir détails
                            </button>
                            <button class="btn btn-primary">
                                <i class="fas fa-download"></i>
                                Télécharger
                            </button>
                        </div>
                    </div>
                    
                    <div class="order-card">
                        <div class="order-header">
                            <div class="order-id">ORD-2024-002</div>
                            <span class="status expédiée">Expédiée</span>
                        </div>
                        <div class="order-details">
                            <div class="detail-item">
                                <i class="fas fa-calendar"></i>
                                <span>10 Jan 2024</span>
                            </div>
                            <div class="detail-item">
                                <i class="fas fa-euro-sign"></i>
                                <span>1,200.00€</span>
                            </div>
                            <div class="detail-item">
                                <i class="fas fa-box"></i>
                                <span>2 articles</span>
                            </div>
                        </div>
                        <div class="order-actions">
                            <button class="btn btn-outline">
                                <i class="fas fa-eye"></i>
                                Voir détails
                            </button>
                            <button class="btn btn-primary">
                                <i class="fas fa-truck"></i>
                                Suivre livraison
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }
    }

    loadQuotesData() {
        const quotesList = document.getElementById('quotes-list');
        if (quotesList) {
            quotesList.innerHTML = `
                <div class="quotes-grid">
                    <div class="quote-card">
                        <div class="quote-header">
                            <div class="quote-id">DEV-2024-001</div>
                            <span class="status en-attente">En attente</span>
                        </div>
                        <div class="quote-details">
                            <div class="detail-item">
                                <i class="fas fa-calendar"></i>
                                <span>20 Jan 2024</span>
                            </div>
                            <div class="detail-item">
                                <i class="fas fa-euro-sign"></i>
                                <span>3,200.00€</span>
                            </div>
                        </div>
                        <div class="quote-actions">
                            <button class="btn btn-primary">
                                <i class="fas fa-check"></i>
                                Accepter
                            </button>
                            <button class="btn btn-outline">
                                <i class="fas fa-eye"></i>
                                Voir détails
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }
    }

    loadCatalogData() {
        const catalogGrid = document.getElementById('catalog-grid');
        if (catalogGrid) {
            catalogGrid.innerHTML = `
                <div class="catalog-grid">
                    <div class="product-card">
                        <div class="product-image">
                            <i class="fas fa-laptop"></i>
                        </div>
                        <div class="product-info">
                            <h3>Ordinateur Portable Pro</h3>
                            <p class="product-price">1,299.00€</p>
                            <button class="btn btn-primary">
                                <i class="fas fa-cart-plus"></i>
                                Ajouter au panier
                            </button>
                        </div>
                    </div>
                    
                    <div class="product-card">
                        <div class="product-image">
                            <i class="fas fa-mobile-alt"></i>
                        </div>
                        <div class="product-info">
                            <h3>Smartphone Business</h3>
                            <p class="product-price">899.00€</p>
                            <button class="btn btn-primary">
                                <i class="fas fa-cart-plus"></i>
                                Ajouter au panier
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }
    }

    loadPaymentsData() {
        const paymentsList = document.getElementById('payments-list');
        if (paymentsList) {
            paymentsList.innerHTML = `
                <div class="payments-grid">
                    <div class="payment-card">
                        <div class="payment-header">
                            <div class="payment-id">PAY-2024-001</div>
                            <span class="status payé">Payé</span>
                        </div>
                        <div class="payment-details">
                            <div class="detail-item">
                                <i class="fas fa-calendar"></i>
                                <span>15 Jan 2024</span>
                            </div>
                            <div class="detail-item">
                                <i class="fas fa-euro-sign"></i>
                                <span>2,450.00€</span>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }
    }

    loadSupportData() {
        const supportTickets = document.getElementById('support-tickets');
        if (supportTickets) {
            supportTickets.innerHTML = `
                <div class="support-grid">
                    <div class="ticket-card">
                        <div class="ticket-header">
                            <div class="ticket-id">TICK-2024-001</div>
                            <span class="status ouvert">Ouvert</span>
                        </div>
                        <div class="ticket-content">
                            <h4>Problème de connexion</h4>
                            <p>Impossible de me connecter à mon compte...</p>
                        </div>
                        <div class="ticket-actions">
                            <button class="btn btn-primary">
                                <i class="fas fa-reply"></i>
                                Répondre
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }
    }

    loadProfileData() {
        const profileInfo = document.getElementById('profile-info');
        if (profileInfo) {
            profileInfo.innerHTML = `
                <div class="profile-card">
                    <div class="profile-header">
                        <div class="profile-avatar">
                            <i class="fas fa-user"></i>
                        </div>
                        <div class="profile-details">
                            <h3>Jean Dupont</h3>
                            <p>jean.dupont@example.com</p>
                        </div>
                    </div>
                    <div class="profile-info-grid">
                        <div class="info-item">
                            <label>Entreprise</label>
                            <span>ACME Corporation</span>
                        </div>
                        <div class="info-item">
                            <label>Téléphone</label>
                            <span>+33 1 23 45 67 89</span>
                        </div>
                        <div class="info-item">
                            <label>Adresse</label>
                            <span>123 Rue de la Paix, 75001 Paris</span>
                        </div>
                    </div>
                </div>
            `;
        }
    }

    checkAuthState() {
        console.log('🔍 Checking authentication state...');
        
        // Hide loading screen immediately
        this.hideLoadingScreen();
        
        // Check for existing authentication token (not demo)
        const token = localStorage.getItem('authToken');
        if (token && !token.startsWith('demo-token')) {
            console.log('✅ Valid auth token found');
            // TODO: Validate token with backend and show dashboard
            this.showDashboard();
            return;
        }
        
        // No valid authentication found, show login page
        console.log('❌ No authentication found, showing login');
        this.showLoginPage();
    }

    initMSAL() {
        try {
            if (typeof msal !== 'undefined' && msal.PublicClientApplication) {
                this.msalInstance = new msal.PublicClientApplication(this.msalConfig);
                console.log('✅ MSAL initialized successfully');
            } else {
                console.warn('⚠️ MSAL library not loaded, using direct redirect');
            }
        } catch (error) {
            console.error('❌ MSAL initialization failed:', error);
        }
    }

    setupEventListeners() {
        // Microsoft Login Button
        document.addEventListener('click', (e) => {
            if (e.target.closest('#microsoft-login-btn')) {
                e.preventDefault();
                this.handleMicrosoftLogin();
            }
        });

        // Demo Login Button
        document.addEventListener('click', (e) => {
            if (e.target.closest('#demo-login-btn')) {
                e.preventDefault();
                this.activateDemoMode();
            }
        });

        // Add event listeners for back buttons
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('back-btn') || e.target.closest('.back-btn')) {
                e.preventDefault();
                this.showDashboard();
            }
        });

        // Navigation buttons - Updated for modern sidebar
        document.addEventListener('click', (e) => {
            // Handle nav-item clicks (modern sidebar)
            if (e.target.closest('.nav-item[data-page]')) {
                e.preventDefault();
                const navItem = e.target.closest('.nav-item[data-page]');
                const page = navItem.getAttribute('data-page');
                this.navigateToPage(page);
            }
            // Handle old nav-link clicks (fallback)
            else if (e.target.matches('[data-page]')) {
                e.preventDefault();
                const page = e.target.getAttribute('data-page');
                this.navigateToPage(page);
            }
            // Handle quick action buttons
            else if (e.target.closest('.quick-action-btn[data-action]')) {
                e.preventDefault();
                const action = e.target.closest('.quick-action-btn[data-action]').getAttribute('data-action');
                this.handleQuickAction(action);
            }
            // Handle stat card clicks (dashboard navigation)
            else if (e.target.closest('.modern-stat-card[data-page]')) {
                e.preventDefault();
                const page = e.target.closest('.modern-stat-card[data-page]').getAttribute('data-page');
                this.navigateToPage(page);
            }
        });

        // Logout button - Updated for modern sidebar
        document.addEventListener('click', (e) => {
            if (e.target.closest('.logout-btn')) {
                e.preventDefault();
                this.logout();
            }
        });
    }

    handleMicrosoftLogin() {
        console.log('🔐 Starting Microsoft authentication...');
        
        const loginBtn = document.getElementById('microsoft-login-btn');
        if (loginBtn) {
            // Show loading state
            const spinner = loginBtn.querySelector('.loading-spinner');
            const arrow = loginBtn.querySelector('.btn-arrow');
            const text = loginBtn.querySelector('.btn-text');
            
            if (spinner && arrow && text) {
                spinner.style.display = 'inline-block';
                arrow.style.display = 'none';
                text.textContent = 'Connexion en cours...';
                loginBtn.disabled = true;
            }
        }
        
        // Try MSAL authentication
        if (this.msalInstance) {
            try {
                this.msalInstance.loginRedirect({
                    scopes: ['openid', 'profile', 'email'],
                    prompt: 'select_account'
                });
            } catch (error) {
                console.error('❌ MSAL login failed:', error);
                this.resetLoginButton();
                this.showToast('Erreur de connexion Microsoft', 'error');
            }
        } else {
            // Fallback: direct redirect to Azure B2C
            const authUrl = `https://toolconsultingb2c.b2clogin.com/toolconsultingb2c.onmicrosoft.com/oauth2/v2.0/authorize?` +
                `client_id=ecc6b8c7-6380-406c-bcd7-640b20933fde&` +
                `response_type=code&` +
                `redirect_uri=${encodeURIComponent(this.getRedirectUri())}&` +
                `response_mode=query&` +
                `scope=openid%20profile%20email&` +
                `state=${Date.now()}&` +
                `p=B2C_1_signupsignin1`;
            
            window.location.href = authUrl;
        }
    }

    resetLoginButton() {
        const loginBtn = document.getElementById('microsoft-login-btn');
        if (loginBtn) {
            const spinner = loginBtn.querySelector('.loading-spinner');
            const arrow = loginBtn.querySelector('.btn-arrow');
            const text = loginBtn.querySelector('.btn-text');
            
            if (spinner && arrow && text) {
                spinner.style.display = 'none';
                arrow.style.display = 'inline-block';
                text.textContent = 'Continuer avec Microsoft';
                loginBtn.disabled = false;
            }
        }
    }

    handleQuickAction(action) {
        console.log(`⚡ Quick action: ${action}`);
        
        switch(action) {
            case 'new-order':
                this.navigateToPage('orders');
                break;
            case 'new-quote':
                this.navigateToPage('quotes');
                break;
            case 'browse-catalog':
                this.navigateToPage('catalog');
                break;
            case 'contact-support':
                this.navigateToPage('support');
                break;
            default:
                console.warn('Unknown quick action:', action);
        }
    }

    logout() {
        console.log('🚪 Logging out...');
        
        // Clear tokens and user data
        localStorage.removeItem('authToken');
        localStorage.removeItem('b2c_auth_state');
        this.currentUser = null;
        
        // Remove demo indicator if exists
        const demoIndicator = document.getElementById('demo-indicator');
        if (demoIndicator) {
            demoIndicator.remove();
        }
        
        // Show login page
        this.showLoginPage();
        
        this.showToast('Déconnexion réussie', 'success');
    }

    showToast(message, type = 'info') {
        console.log(`🍞 Toast: ${message} (${type})`);
        
        // Create toast element
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : '#17a2b8'};
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 10000;
            font-size: 14px;
            font-weight: 500;
            max-width: 300px;
            opacity: 0;
            transform: translateX(100%);
            transition: all 0.3s ease;
        `;
        toast.textContent = message;
        
        document.body.appendChild(toast);
        
        // Animate in
        setTimeout(() => {
            toast.style.opacity = '1';
            toast.style.transform = 'translateX(0)';
        }, 100);
        
        // Remove after 3 seconds
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 300);
        }, 3000);
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('🌟 DOM loaded, initializing app...');
    window.clientPortalApp = new ClientPortalApp();
});

// Fallback initialization if DOMContentLoaded already fired
if (document.readyState === 'loading') {
    // DOM not yet loaded, wait for DOMContentLoaded
} else {
    // DOM already loaded
    console.log('🌟 DOM already loaded, initializing app immediately...');
    window.clientPortalApp = new ClientPortalApp();
}
