class PortalApp {
    constructor() {
        this.msalInstance = null;
        this.currentUser = null;
        this.isInitialized = false;
        
        console.log('🚀 Initialisation du Portail Client...');
        this.init();
    }

    async init() {
        try {
            // Configurer les événements d'abord
            this.setupEventListeners();
            
            // Vérifier si le mode démo est demandé via l'URL
            if (this.checkDemoMode()) {
                this.activateDemoMode();
                this.isInitialized = true;
                console.log('✅ Application initialisée en mode démo');
                return;
            }
            
            // Initialiser la configuration Azure
            await this.initializeMSAL();
            
            // Vérifier si on revient d'une connexion
            if (typeof window.checkAuthCallback === 'function') {
                window.checkAuthCallback();
            }
            
            // Vérifier si l'utilisateur est déjà connecté (token en localStorage)
            await this.checkExistingAuth();
            
            // Afficher la page appropriée
            if (!this.currentUser) {
                this.showLoginPage();
            } else {
                this.showDashboard();
                this.loadUserData();
            }
            
            this.isInitialized = true;
            console.log('✅ Application initialisée avec succès');
            
        } catch (error) {
            console.error('❌ Erreur d\'initialisation:', error);
            this.showLoginPage();
            this.showNotification('Application initialisée en mode dégradé', 'warning');
        }
    }

    checkDemoMode() {
        const urlParams = new URLSearchParams(window.location.search);
        const hasDemo = urlParams.get('demo') === 'true' || window.location.hash.includes('demo');
        console.log('🔍 Vérification mode démo:', { hasDemo, url: window.location.href });
        return hasDemo;
    }

    activateDemoMode() {
        console.log('🎭 Activation du mode démo...');
        
        // Créer un utilisateur démo
        this.currentUser = {
            id: 'demo-user',
            name: 'Jean Dupont',
            email: 'jean.dupont@toolconsulting.com',
            role: 'Client Premium',
            avatar: 'JD'
        };
        
        // Forcer l'affichage du dashboard
        const loginPage = document.getElementById('login-page');
        const dashboardContainer = document.getElementById('dashboard-page');
        
        console.log('🔍 Éléments trouvés:', { 
            loginPage: !!loginPage, 
            dashboardContainer: !!dashboardContainer 
        });
        
        if (loginPage) {
            loginPage.style.display = 'none';
            console.log('✅ Page de connexion masquée');
        }
        
        if (dashboardContainer) {
            dashboardContainer.style.display = 'block';
            console.log('✅ Dashboard affiché');
        }
        
        // Mettre à jour le contenu du dashboard
        this.updateDashboardContent();
        this.setupDashboardNavigation();
        
        // Afficher notification mode démo
        this.showNotification('Mode démo activé avec données non réelles', 'info');
        
        console.log('🎭 Mode démo activé avec succès');
    }

    setupEventListeners() {
        // Bouton de connexion Microsoft
        const microsoftBtn = document.getElementById('microsoft-login-btn');
        if (microsoftBtn) {
            microsoftBtn.addEventListener('click', () => this.loginWithMicrosoft());
        }
        
        // Bouton mode démo
        const demoBtn = document.getElementById('demo-btn');
        if (demoBtn) {
            demoBtn.addEventListener('click', () => this.activateDemoMode());
        }
    }

    showLoginPage() {
        const loginPage = document.getElementById('login-page');
        const dashboardContainer = document.getElementById('dashboard-page');
        
        if (loginPage) loginPage.style.display = 'flex';
        if (dashboardContainer) dashboardContainer.style.display = 'none';
    }

    showDashboard() {
        const loginPage = document.getElementById('login-page');
        const dashboardContainer = document.getElementById('dashboard-page');
        
        if (loginPage) loginPage.style.display = 'none';
        if (dashboardContainer) dashboardContainer.style.display = 'block';
        
        this.updateDashboardContent();
        this.setupDashboardNavigation();
    }

    updateDashboardContent() {
        const pageTitle = document.getElementById('currentPageTitle');
        const content = document.getElementById('dashboard-content');
        
        if (pageTitle) {
            pageTitle.innerHTML = '<i class="fas fa-chart-bar"></i> Dashboard - ' + new Date().toLocaleDateString('fr-FR');
        }
        
        if (content) {
            content.innerHTML = `
                <div class="dashboard-section">
                    <h2 class="section-title">
                        <i class="fas fa-chart-line"></i>
                        Statistiques en Temps Réel
                    </h2>
                    <div class="stats-grid">
                        <div class="stat-card clickable" data-page="orders">
                            <div class="stat-icon" style="background: #3b82f6;">
                                <i class="fas fa-shopping-cart"></i>
                            </div>
                            <div class="stat-number">${this.getRandomNumber(15, 45)}</div>
                            <div class="stat-label">Commandes</div>
                        </div>
                        <div class="stat-card clickable" data-page="quotes">
                            <div class="stat-icon" style="background: #10b981;">
                                <i class="fas fa-file-invoice"></i>
                            </div>
                            <div class="stat-number">${this.getRandomNumber(8, 25)}</div>
                            <div class="stat-label">Devis</div>
                        </div>
                        <div class="stat-card clickable" data-page="payments">
                            <div class="stat-icon" style="background: #f59e0b;">
                                <i class="fas fa-credit-card"></i>
                            </div>
                            <div class="stat-number">${this.getRandomNumber(1200, 8500)}€</div>
                            <div class="stat-label">Paiements</div>
                        </div>
                        <div class="stat-card clickable" data-page="support">
                            <div class="stat-icon" style="background: #ef4444;">
                                <i class="fas fa-headset"></i>
                            </div>
                            <div class="stat-number">${this.getRandomNumber(2, 8)}</div>
                            <div class="stat-label">Tickets</div>
                        </div>
                    </div>
                </div>
            `;
        }
    }

    setupDashboardNavigation() {
        console.log('🔧 Configuration de la navigation...');
        
        // Navigation principale
        document.querySelectorAll('[data-page]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = e.currentTarget.getAttribute('data-page');
                console.log('🔄 Navigation vers:', page);
                this.navigateToPage(page);
            });
        });
        
        // Bouton de déconnexion
        const logoutBtn = document.querySelector('.logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.logout();
            });
        }
        
        console.log('✅ Navigation configurée');
    }

    navigateToPage(page) {
        console.log('🔄 Navigation vers la page:', page);
        
        // Mettre à jour les liens actifs
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        
        const activeLink = document.querySelector(`[data-page="${page}"]`);
        if (activeLink && activeLink.classList.contains('nav-link')) {
            activeLink.classList.add('active');
        }
        
        const pageTitle = document.getElementById('currentPageTitle');
        const content = document.getElementById('dashboard-content');
        
        console.log('📍 Éléments trouvés:', { pageTitle: !!pageTitle, content: !!content });
        
        if (!pageTitle || !content) {
            console.error('❌ Éléments de page non trouvés:', { pageTitle, content });
            return;
        }
        
        switch(page) {
            case 'dashboard':
                console.log('📊 Affichage du dashboard');
                this.updateDashboardContent();
                break;
            case 'orders':
                console.log('📦 Affichage des commandes');
                this.showOrdersPage(pageTitle, content);
                break;
            case 'quotes':
                console.log('📋 Affichage des devis');
                this.showQuotesPage(pageTitle, content);
                break;
            case 'catalog':
                console.log('📚 Affichage du catalogue');
                this.showCatalogPage(pageTitle, content);
                break;
            case 'payments':
                console.log('💳 Affichage des paiements');
                this.showPaymentsPage(pageTitle, content);
                break;
            case 'support':
                console.log('🎧 Affichage du support');
                this.showSupportPage(pageTitle, content);
                break;
            case 'profile':
                console.log('👤 Affichage du profil');
                this.showProfilePage(pageTitle, content);
                break;
            default:
                console.log('❓ Page non reconnue:', page);
        }
    }

    showOrdersPage(pageTitle, content) {
        pageTitle.innerHTML = '<i class="fas fa-shopping-cart"></i> Mes Commandes';
        
        const ordersList = this.generateOrdersList();
        const statusOverview = this.generateOrdersStats();
        
        content.innerHTML = `
            <div class="dashboard-section">
                <h2 class="section-title">
                    <i class="fas fa-shopping-cart"></i>
                    Mes Commandes
                </h2>
                <div class="filters-bar">
                    <select class="period-selector">
                        <option>Tous les statuts</option>
                        <option>En cours</option>
                        <option>Livrées</option>
                        <option>En attente</option>
                    </select>
                    <button class="btn-secondary">
                        <i class="fas fa-plus"></i>
                        Nouvelle commande
                    </button>
                </div>
                ${statusOverview}
                <div class="orders-list">
                    ${ordersList}
                </div>
            </div>
        `;
        this.setupDashboardNavigation();
    }

    showQuotesPage(pageTitle, content) {
        pageTitle.innerHTML = '<i class="fas fa-file-invoice"></i> Mes Devis';
        
        const quotesList = this.generateQuotesList();
        const quotesStats = this.generateQuotesStats();
        
        content.innerHTML = `
            <div class="dashboard-section">
                <h2 class="section-title">
                    <i class="fas fa-file-invoice"></i>
                    Mes Devis
                </h2>
                <div class="filters-bar">
                    <select class="period-selector">
                        <option>Tous les devis</option>
                        <option>En attente</option>
                        <option>Approuvés</option>
                        <option>Expirés</option>
                    </select>
                    <button class="btn-secondary">
                        <i class="fas fa-plus"></i>
                        Demander un devis
                    </button>
                </div>
                ${quotesStats}
                <div class="quotes-list">
                    ${quotesList}
                </div>
            </div>
        `;
        this.setupDashboardNavigation();
    }

    showPaymentsPage(pageTitle, content) {
        pageTitle.innerHTML = '<i class="fas fa-credit-card"></i> Paiements';
        
        const paymentsList = this.generatePaymentsList();
        const paymentsStats = this.generatePaymentsStats();
        
        content.innerHTML = `
            <div class="dashboard-section">
                <h2 class="section-title">
                    <i class="fas fa-credit-card"></i>
                    Historique des Paiements
                </h2>
                <div class="filters-bar">
                    <select class="period-selector">
                        <option>Tous les paiements</option>
                        <option>Payés</option>
                        <option>En attente</option>
                        <option>Échoués</option>
                    </select>
                    <button class="btn-secondary">
                        <i class="fas fa-plus"></i>
                        Nouveau paiement
                    </button>
                </div>
                ${paymentsStats}
                <div class="payments-list">
                    ${paymentsList}
                </div>
            </div>
        `;
        this.setupDashboardNavigation();
    }

    showCatalogPage(pageTitle, content) {
        pageTitle.innerHTML = '<i class="fas fa-boxes"></i> Catalogue';
        
        const catalogItems = this.generateCatalogItems();
        
        content.innerHTML = `
            <div class="dashboard-section">
                <h2 class="section-title">
                    <i class="fas fa-boxes"></i>
                    Catalogue de Produits
                </h2>
                <div class="catalog-filters" style="margin-bottom: 30px;">
                    <input type="text" placeholder="Rechercher un produit..." style="padding: 10px; border: 1px solid #ddd; border-radius: 8px; width: 300px; margin-right: 15px;">
                    <select style="padding: 10px; border: 1px solid #ddd; border-radius: 8px; margin-right: 15px;">
                        <option>Toutes les catégories</option>
                        <option>Électronique</option>
                        <option>Mécanique</option>
                        <option>Logiciels</option>
                    </select>
                    <button class="btn-secondary" style="padding: 10px 20px;">
                        <i class="fas fa-search"></i>
                        Rechercher
                    </button>
                </div>
                <div class="catalog-grid">
                    ${catalogItems}
                </div>
            </div>
        `;
        this.setupDashboardNavigation();
    }

    showSupportPage(pageTitle, content) {
        pageTitle.innerHTML = '<i class="fas fa-headset"></i> Support';
        
        const ticketsList = this.generateTicketsList();
        
        content.innerHTML = `
            <div class="dashboard-section">
                <h2 class="section-title">
                    <i class="fas fa-headset"></i>
                    Centre de Support
                </h2>
                <div class="filters-bar">
                    <select class="period-selector">
                        <option>Tous les tickets</option>
                        <option>Ouverts</option>
                        <option>En cours</option>
                        <option>Fermés</option>
                    </select>
                    <button class="btn-secondary">
                        <i class="fas fa-plus"></i>
                        Nouveau ticket
                    </button>
                </div>
                <div class="tickets-list">
                    ${ticketsList}
                </div>
            </div>
        `;
        this.setupDashboardNavigation();
    }

    showProfilePage(pageTitle, content) {
        pageTitle.innerHTML = '<i class="fas fa-user"></i> Mon Profil';
        
        content.innerHTML = `
            <div class="dashboard-section">
                <h2 class="section-title">
                    <i class="fas fa-user"></i>
                    Informations du Profil
                </h2>
                <div class="profile-info">
                    <div class="info-item">
                        <label>Nom complet:</label>
                        <span>${this.currentUser?.name || 'Jean Dupont'}</span>
                    </div>
                    <div class="info-item">
                        <label>Email:</label>
                        <span>${this.currentUser?.email || 'jean.dupont@toolconsulting.com'}</span>
                    </div>
                    <div class="info-item">
                        <label>Rôle:</label>
                        <span>${this.currentUser?.role || 'Client Premium'}</span>
                    </div>
                    <div class="info-item">
                        <label>Membre depuis:</label>
                        <span>Janvier 2023</span>
                    </div>
                    <div class="info-item">
                        <label>Dernière connexion:</label>
                        <span>${new Date().toLocaleDateString('fr-FR')}</span>
                    </div>
                </div>
                <div style="margin-top: 30px;">
                    <button class="btn-primary" style="margin-right: 15px;">
                        <i class="fas fa-edit"></i>
                        Modifier le profil
                    </button>
                    <button class="btn-secondary">
                        <i class="fas fa-key"></i>
                        Changer le mot de passe
                    </button>
                </div>
            </div>
        `;
        this.setupDashboardNavigation();
    }

    // Méthodes de génération de contenu
    generateOrdersList() {
        const orders = [];
        const statuses = [
            { name: 'Livrée', class: 'positive', icon: '✅' },
            { name: 'En cours', class: '', icon: '🔄' },
            { name: 'En attente', class: 'negative', icon: '⏳' }
        ];
        
        for (let i = 0; i < 6; i++) {
            const status = statuses[Math.floor(Math.random() * statuses.length)];
            const orderDate = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000);
            
            orders.push(`
                <div class="order-item">
                    <div class="order-header">
                        <div class="order-number">📦 CMD-${Math.floor(Math.random() * 9000) + 1000}</div>
                        <div class="order-status ${status.class}">${status.icon} ${status.name}</div>
                    </div>
                    <div class="order-details">
                        <div class="order-info">
                            <div class="order-date">📅 ${orderDate.toLocaleDateString('fr-FR')}</div>
                            <div class="order-amount">💰 ${Math.floor(Math.random() * 4500) + 500}€</div>
                        </div>
                        <div class="order-actions">
                            <button class="btn-primary">📄 Facture</button>
                            <button class="btn-secondary">🔄 Renouveler</button>
                        </div>
                    </div>
                </div>
            `);
        }
        
        return orders.join('');
    }

    generateQuotesList() {
        const quotes = [];
        const statuses = [
            { name: 'En attente', class: '', icon: '⏳' },
            { name: 'Approuvé', class: 'positive', icon: '✅' },
            { name: 'Expiré', class: 'negative', icon: '❌' },
            { name: 'Brouillon', class: '', icon: '📝' }
        ];
        
        for (let i = 0; i < 5; i++) {
            const status = statuses[Math.floor(Math.random() * statuses.length)];
            const quoteDate = new Date(Date.now() - Math.random() * 60 * 24 * 60 * 60 * 1000);
            
            quotes.push(`
                <div class="quote-item">
                    <div class="quote-header">
                        <div class="quote-number">📋 DEVIS-${Math.floor(Math.random() * 900) + 100}</div>
                        <div class="quote-status ${status.class}">${status.icon} ${status.name}</div>
                    </div>
                    <div class="quote-details">
                        <div class="quote-project">🏗️ Projet ${['Alpha', 'Beta', 'Gamma', 'Delta'][Math.floor(Math.random() * 4)]}</div>
                        <div class="quote-amount">💰 ${Math.floor(Math.random() * 8000) + 1000}€</div>
                        <div class="quote-date">📅 ${quoteDate.toLocaleDateString('fr-FR')}</div>
                    </div>
                    <div class="quote-actions">
                        <button class="btn-primary">✅ Accepter</button>
                        <button class="btn-secondary">📄 PDF</button>
                    </div>
                </div>
            `);
        }
        
        return quotes.join('');
    }

    generatePaymentsList() {
        const payments = [];
        const statuses = [
            { name: 'Payé', class: 'positive', icon: '✅' },
            { name: 'En attente', class: '', icon: '⏳' },
            { name: 'Échoué', class: 'negative', icon: '❌' }
        ];
        
        for (let i = 0; i < 7; i++) {
            const status = statuses[Math.floor(Math.random() * statuses.length)];
            const paymentDate = new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000);
            
            payments.push(`
                <div class="payment-item">
                    <div class="payment-header">
                        <div class="payment-id">💳 PAY-${Math.floor(Math.random() * 9000) + 1000}</div>
                        <div class="payment-status ${status.class}">${status.icon} ${status.name}</div>
                    </div>
                    <div class="payment-details">
                        <div class="payment-info">
                            <div class="payment-date">📅 ${paymentDate.toLocaleDateString('fr-FR')}</div>
                            <div class="payment-amount">💰 ${Math.floor(Math.random() * 4500) + 500}€</div>
                            <div class="payment-method">💳 Carte **** ${Math.floor(Math.random() * 9000) + 1000}</div>
                        </div>
                        <div class="payment-actions">
                            <button class="btn-primary">📄 Reçu</button>
                            <button class="btn-secondary">📧 Email</button>
                        </div>
                    </div>
                </div>
            `);
        }
        
        return payments.join('');
    }

    generateCatalogItems() {
        const items = [];
        const products = [
            { name: 'Ordinateur Pro', icon: '💻', category: 'Électronique' },
            { name: 'Logiciel CRM', icon: '📊', category: 'Logiciels' },
            { name: 'Serveur Rack', icon: '🖥️', category: 'Électronique' },
            { name: 'Licence Office', icon: '📄', category: 'Logiciels' },
            { name: 'Switch Réseau', icon: '🔌', category: 'Électronique' },
            { name: 'Formation IT', icon: '🎓', category: 'Services' }
        ];
        
        for (let i = 0; i < 6; i++) {
            const product = products[i];
            const price = Math.floor(Math.random() * 2000) + 200;
            
            items.push(`
                <div class="catalog-item">
                    <div class="item-image">
                        <span style="font-size: 32px;">${product.icon}</span>
                    </div>
                    <div class="item-info">
                        <h4>${product.name}</h4>
                        <p style="color: #666; font-size: 14px;">${product.category}</p>
                        <div class="item-price">${price}€</div>
                        <button class="item-btn">
                            <i class="fas fa-cart-plus"></i>
                            Ajouter au panier
                        </button>
                    </div>
                </div>
            `);
        }
        
        return items.join('');
    }

    generateTicketsList() {
        const tickets = [];
        const statuses = [
            { name: 'Ouvert', class: 'negative', icon: '🔴' },
            { name: 'En cours', class: '', icon: '🟡' },
            { name: 'Fermé', class: 'positive', icon: '🟢' }
        ];
        
        for (let i = 0; i < 4; i++) {
            const status = statuses[Math.floor(Math.random() * statuses.length)];
            const ticketDate = new Date(Date.now() - Math.random() * 14 * 24 * 60 * 60 * 1000);
            
            tickets.push(`
                <div class="ticket-item">
                    <div class="ticket-header">
                        <div class="ticket-number">🎫 TICKET-${Math.floor(Math.random() * 900) + 100}</div>
                        <div class="ticket-status ${status.class}">${status.icon} ${status.name}</div>
                    </div>
                    <div class="ticket-details">
                        <div class="ticket-subject">🔧 ${['Problème de connexion', 'Demande de fonctionnalité', 'Bug interface', 'Question facturation'][Math.floor(Math.random() * 4)]}</div>
                        <div class="ticket-date">📅 ${ticketDate.toLocaleDateString('fr-FR')}</div>
                    </div>
                    <div class="ticket-actions">
                        <button class="btn-primary">👁️ Voir</button>
                        <button class="btn-secondary">💬 Répondre</button>
                    </div>
                </div>
            `);
        }
        
        return tickets.join('');
    }

    generateOrdersStats() {
        return `
            <div class="status-overview">
                <div class="status-item">
                    <span class="status-label">Commandes livrées</span>
                    <span class="status-count">${this.getRandomNumber(12, 28)}</span>
                </div>
                <div class="status-item">
                    <span class="status-label">En cours de traitement</span>
                    <span class="status-count">${this.getRandomNumber(3, 8)}</span>
                </div>
                <div class="status-item">
                    <span class="status-label">En attente</span>
                    <span class="status-count">${this.getRandomNumber(1, 5)}</span>
                </div>
            </div>
        `;
    }

    generateQuotesStats() {
        return `
            <div class="status-overview">
                <div class="status-item">
                    <span class="status-label">Devis approuvés</span>
                    <span class="status-count">${this.getRandomNumber(8, 15)}</span>
                </div>
                <div class="status-item">
                    <span class="status-label">En attente d'approbation</span>
                    <span class="status-count">${this.getRandomNumber(2, 6)}</span>
                </div>
                <div class="status-item">
                    <span class="status-label">Expirés</span>
                    <span class="status-count">${this.getRandomNumber(1, 3)}</span>
                </div>
            </div>
        `;
    }

    generatePaymentsStats() {
        return `
            <div class="status-overview">
                <div class="status-item">
                    <span class="status-label">Paiements réussis</span>
                    <span class="status-count">${this.getRandomNumber(25, 45)}</span>
                </div>
                <div class="status-item">
                    <span class="status-label">En attente</span>
                    <span class="status-count">${this.getRandomNumber(2, 8)}</span>
                </div>
                <div class="status-item">
                    <span class="status-label">Total payé</span>
                    <span class="status-count">${this.getRandomNumber(15000, 45000)}€</span>
                </div>
            </div>
        `;
    }

    // Méthodes utilitaires
    getRandomNumber(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    showNotification(message, type = 'info') {
        console.log(`📢 ${type.toUpperCase()}: ${message}`);
        // Ici vous pourriez ajouter une vraie notification UI
    }

    logout() {
        console.log('👋 Déconnexion...');
        this.currentUser = null;
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user_data');
        this.showLoginPage();
        this.showNotification('Déconnexion réussie', 'success');
    }

    // Méthodes Azure (stubs pour le moment)
    async initializeMSAL() {
        console.log('🔐 Initialisation MSAL...');
        // Stub pour l'initialisation Azure
    }

    async checkExistingAuth() {
        console.log('🔍 Vérification authentification existante...');
        // Stub pour vérifier l'auth existante
    }

    loginWithMicrosoft() {
        console.log('🔐 Connexion Microsoft...');
        if (typeof window.connectWithMicrosoft === 'function') {
            window.connectWithMicrosoft();
        } else {
            console.error('Fonction connectWithMicrosoft non trouvée');
        }
    }

    async loadUserData() {
        console.log('👤 Chargement des données utilisateur...');
        // Stub pour charger les données utilisateur
    }
}

// Initialiser l'application une seule fois
if (!window.portalApp) {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            console.log('🚀 Initialisation PortalApp via DOMContentLoaded');
            window.portalApp = new PortalApp();
        });
    } else {
        console.log('🚀 Initialisation PortalApp immédiate');
        window.portalApp = new PortalApp();
    }
}
