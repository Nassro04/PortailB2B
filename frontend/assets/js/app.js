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

    async initializeMSAL() {
        try {
            // Vérifier si la configuration Azure est disponible
            if (!window.AZURE_CONFIG) {
                console.error('❌ Configuration Azure non disponible');
                throw new Error('Configuration Azure manquante');
            }

            console.log('🔧 Configuration Azure B2C:', window.AZURE_CONFIG);
            console.log('✅ Configuration Azure B2C initialisée avec succès');

        } catch (error) {
            console.error('❌ Erreur d\'initialisation Azure:', error);
            this.showNotification('Erreur de configuration Microsoft: ' + error.message, 'error');
        }
    }

    showLoginPage() {
        const loginPage = document.getElementById('login-page');
        const dashboardPage = document.getElementById('dashboard-page');
        
        if (loginPage) loginPage.style.display = 'block';
        if (dashboardPage) dashboardPage.style.display = 'none';
        
        // Nettoyer l'URL
        this.cleanUrl();
        
        console.log('📄 Page de connexion affichée');
    }

    showDashboard() {
        const loginPage = document.getElementById('login-page');
        const dashboardPage = document.getElementById('dashboard-page');
        
        if (loginPage) loginPage.style.display = 'none';
        if (dashboardPage) dashboardPage.style.display = 'block';
        
        // Mettre à jour les informations utilisateur
        this.updateUserInfo();
        
        // Charger les statistiques
        this.loadStats();
        
        console.log('📊 Dashboard affiché');
    }

    updateUserInfo() {
        if (!this.currentUser) return;
        
        const userName = document.getElementById('userName');
        const userEmail = document.getElementById('userEmail');
        const userNameSmall = document.getElementById('userNameSmall');
        
        if (userName) userName.textContent = this.currentUser.name || 'Utilisateur';
        if (userEmail) userEmail.textContent = this.currentUser.email || 'email@example.com';
        if (userNameSmall) userNameSmall.textContent = this.currentUser.name || 'Utilisateur Démo';
    }

    setupEventListeners() {
        // Bouton de connexion Microsoft
        const msLoginBtn = document.getElementById('microsoft-login-btn');
        if (msLoginBtn) {
            msLoginBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.handleMicrosoftLogin();
            });
        }

        // Bouton Mode Démo
        const demoBtn = document.getElementById('demo-btn');
        console.log('Demo button found:', demoBtn);
        if (demoBtn) {
            demoBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Demo button clicked!');
                this.activateDemoMode();
            });
        } else {
            console.error('Demo button not found!');
        }

        // Navigation entre les pages
        document.addEventListener('click', (e) => {
            // Bouton de déconnexion
            if (e.target.closest('.logout-btn')) {
                e.preventDefault();
                this.logout();
                return;
            }

            // Navigation via les liens du menu
            const navLink = e.target.closest('.nav-link');
            if (navLink) {
                e.preventDefault();
                const page = navLink.dataset.page;
                if (page) {
                    this.navigateToPage(page);
                }
                return;
            }

            // Navigation via les liens de la page de connexion
            const quickLink = e.target.closest('.quick-link, .support-link');
            if (quickLink) {
                e.preventDefault();
                const page = quickLink.dataset.page;
                if (page) {
                    // Activer le mode démo d'abord si pas encore connecté
                    if (!this.currentUser) {
                        this.activateDemoMode();
                        // Petit délai pour laisser le dashboard s'afficher
                        setTimeout(() => {
                            this.navigateToPage(page);
                        }, 100);
                    } else {
                        this.navigateToPage(page);
                    }
                }
                return;
            }

            // Navigation via les cartes statistiques
            const statCard = e.target.closest('.stat-card.clickable');
            if (statCard) {
                e.preventDefault();
                const page = statCard.dataset.page;
                if (page) {
                    this.navigateToPage(page);
                }
                return;
            }

            // Navigation via les tuiles d'applications
            const appTile = e.target.closest('.app-tile');
            if (appTile) {
                e.preventDefault();
                const page = appTile.dataset.page;
                if (page) {
                    this.navigateToPage(page);
                }
                return;
            }

            // Navigation via les tuiles d'espaces de travail
            const workspaceTile = e.target.closest('.workspace-tile');
            if (workspaceTile) {
                e.preventDefault();
                const page = workspaceTile.dataset.page;
                if (page) {
                    this.navigateToPage(page);
                }
                return;
            }

            // Boutons d'action rapide du dashboard
            const actionBtn = e.target.closest('.action-btn');
            if (actionBtn) {
                e.preventDefault();
                const page = actionBtn.dataset.page;
                if (page) {
                    this.navigateToPage(page);
                }
                return;
            }

            // Boutons d'action dans les pages
            const newOrderBtn = e.target.closest('#newOrderBtn');
            if (newOrderBtn) {
                e.preventDefault();
                this.showNotification('Fonctionnalité "Nouvelle Commande" en développement', 'info');
                return;
            }

            const newQuoteBtn = e.target.closest('#newQuoteBtn');
            if (newQuoteBtn) {
                e.preventDefault();
                this.showNotification('Fonctionnalité "Nouveau Devis" en développement', 'info');
                return;
            }

            const newTicketBtn = e.target.closest('#newTicketBtn');
            if (newTicketBtn) {
                e.preventDefault();
                this.showNotification('Fonctionnalité "Nouveau Ticket" en développement', 'info');
                return;
            }

            const addAddressBtn = e.target.closest('#addAddressBtn');
            if (addAddressBtn) {
                e.preventDefault();
                this.showNotification('Fonctionnalité "Ajouter Adresse" en développement', 'info');
                return;
            }

            // Boutons dans les cartes (Voir détails, télécharger, etc.)
            const otherBtn = e.target.closest('.btn-secondary, .btn-primary');
            if (otherBtn && !otherBtn.id && !otherBtn.classList.contains('action-btn')) {
                e.preventDefault();
                const btnText = otherBtn.textContent.trim();
                this.showNotification(`Fonctionnalité "${btnText}" en développement`, 'info');
                return;
            }
        });

        // Filtres et recherche
        this.setupFilters();
    }

    async handleMicrosoftLogin() {
        const loginBtn = document.getElementById('microsoft-login-btn');
        const btnText = document.getElementById('btnText');
        const loadingSpinner = document.getElementById('loadingSpinner');

        try {
            // Afficher le spinner de chargement
            if (loginBtn) loginBtn.disabled = true;
            if (btnText) btnText.textContent = 'Redirection en cours...';
            if (loadingSpinner) loadingSpinner.style.display = 'inline-block';

            console.log('🔐 Redirection vers Azure B2C...');
            
            // Utiliser la fonction de connexion directe
            if (typeof window.connectWithMicrosoft === 'function') {
                window.connectWithMicrosoft();
            } else {
                throw new Error('Fonction de connexion non disponible');
            }

        } catch (error) {
            console.error('❌ Erreur de connexion Microsoft:', error);
            this.showNotification('Erreur de redirection vers Microsoft', 'error');
            
            // Restaurer le bouton
            if (loginBtn) loginBtn.disabled = false;
            if (btnText) btnText.textContent = 'Se connecter avec Microsoft';
            if (loadingSpinner) loadingSpinner.style.display = 'none';
        }
    }

    async fetchUserProfile(accessToken) {
        try {
            const response = await fetch('https://graph.microsoft.com/v1.0/me', {
                headers: {
                    'Authorization': `Bearer ${accessToken}`
                }
            });
            
            if (response.ok) {
                return await response.json();
            }
            throw new Error('Erreur lors de la récupération du profil utilisateur');
        } catch (error) {
            console.error('❌ Erreur récupération profil:', error);
            return {};
        }
    }

    async authenticateWithBackend(user) {
        try {
            const response = await fetch('/Portailclient/backend/api/auth/microsoft-login.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    accessToken: user.accessToken,
                    userInfo: {
                        id: user.id,
                        name: user.name,
                        email: user.email
                    }
                })
            });

            // Initialize AOS
            AOS.init({
                duration: 800,
                easing: 'ease-out-cubic',
                once: true,
                offset: 100
            });

            // Initialize particle background
            this.initParticles();

            if (response.ok) {
                const result = await response.json();
                if (result.success) {
                    // Stocker le JWT token du backend
                    localStorage.setItem('authToken', result.token);
                    console.log('✅ Authentification backend réussie');
                } else {
                    throw new Error(result.message || 'Erreur d\'authentification backend');
                }
            } else {
                throw new Error('Erreur de communication avec le backend');
            }
        } catch (error) {
            console.error('❌ Erreur authentification backend:', error);
            this.showNotification('Erreur d\'authentification backend', 'warning');
        }
    }

    loadUserData() {
        // Charger les données utilisateur réelles depuis le backend
        this.loadDashboardStats();
        this.loadDashboardActivities();
        this.updateUserInfo();
        console.log('✅ Données utilisateur chargées');
    }

    async loadDashboardStats() {
        try {
            const token = localStorage.getItem('authToken');
            if (!token) return;

            const response = await fetch('/Portailclient/backend/api/dashboard/stats.php', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const stats = await response.json();
                document.getElementById('ordersCount').textContent = stats.orders || 0;
                document.getElementById('quotesCount').textContent = stats.quotes || 0;
                document.getElementById('paymentsTotal').textContent = (stats.payments || 0) + '€';
                document.getElementById('notificationsCount').textContent = stats.notifications || 0;
            }
        } catch (error) {
            console.error('❌ Erreur chargement stats:', error);
            // Fallback avec données par défaut
            this.loadDefaultStats();
        }
    }

    loadDefaultStats() {
        document.getElementById('ordersCount').textContent = '0';
        document.getElementById('quotesCount').textContent = '0';
        document.getElementById('paymentsTotal').textContent = '0€';
        document.getElementById('notificationsCount').textContent = '0';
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
            customer_id: 'DEMO001',
            status: 'active',
            company: 'Tool Consulting SARL',
            phone: '+33 1 23 45 67 89'
        };
        
        // Stocker un token démo
        localStorage.setItem('authToken', 'demo-token-' + Date.now());
        
        // Create dynamic dashboard with animated values
        const randomOrders = Math.floor(Math.random() * 20) + 15;
        const randomQuotes = Math.floor(Math.random() * 10) + 5;
        const randomProducts = Math.floor(Math.random() * 100) + 150;
        const randomRevenue = Math.floor(Math.random() * 20000) + 15000;
        
        document.body.innerHTML = `
            <div id="dashboard-page" class="dashboard-container" style="display: flex; flex-direction: row; width: 100%; height: 100vh;">
                <!-- Sidebar Navigation -->
                <nav class="sidebar">
                    <div class="sidebar-header">
                        <div class="sidebar-brand">
                            <i class="fab fa-microsoft"></i>
                            <span>Portail Client</span>
                        </div>
                    </div>
                    <div class="sidebar-menu">
                        <a href="#" class="nav-link active" data-page="dashboard">
                            <i class="fas fa-chart-bar"></i>
                            <span>Dashboard</span>
                        </a>
                        <div class="quick-links">
                            <a href="#" class="quick-link" data-page="orders">
                                <i class="fas fa-shopping-cart"></i>
                                <span>Mes Commandes (${randomOrders})</span>
                            </a>
                            <a href="#" class="quick-link" data-page="quotes">
                                <i class="fas fa-file-invoice"></i>
                                <span>Mes Devis (${randomQuotes})</span>
                            </a>
                            <a href="#" class="quick-link" data-page="catalog">
                                <i class="fas fa-boxes"></i>
                                <span>Catalogue (${randomProducts} produits)</span>
                            </a>
                            <a href="#" class="quick-link" data-page="payments">
                                <i class="fas fa-credit-card"></i>
                                <span>Paiements</span>
                            </a>
                        </div>
                        <a href="#" class="nav-link" data-page="support">
                            <i class="fas fa-headset"></i>
                            <span>Support</span>
                        </a>
                        <a href="#" class="nav-link" data-page="profile">
                            <i class="fas fa-user"></i>
                            <span>Profil</span>
                        </a>
                    </div>
                    <div class="sidebar-footer">
                        <button class="logout-btn">
                            <i class="fas fa-sign-out-alt"></i> Déconnexion
                        </button>
                    </div>
                </nav>

                <!-- Main Content Area -->
                <div class="main-content" style="background: white;">
                    <!-- Top Bar -->
                    <div class="top-bar">
                        <div class="page-title" id="currentPageTitle">
                            <i class="fas fa-chart-bar"></i>
                            Dashboard - ${new Date().toLocaleDateString('fr-FR')}
                        </div>
                        <div class="user-profile">
                            <div class="user-info-small">
                                <div class="user-name-small">Jean Dupont</div>
                                <div class="user-role">Client Premium</div>
                            </div>
                            <div class="user-avatar-small">
                                <i class="fas fa-user"></i>
                            </div>
                        </div>
                    </div>

                    <!-- Dashboard Content -->
                    <div id="dashboard-content" class="page-content" style="background: white;">
                        <!-- Live Stats Section -->
                        <div class="dashboard-section">
                            <h2 class="section-title">
                                <i class="fas fa-chart-line"></i>
                                Statistiques en Temps Réel
                            </h2>
                            <div class="advanced-stats">
                                <div class="advanced-stat-card clickable" data-page="orders">
                                    <div class="stat-header">
                                        <div class="stat-icon" style="background: #3b82f6;">
                                            <i class="fas fa-shopping-cart"></i>
                                        </div>
                                        <div class="stat-trend positive">
                                            <i class="fas fa-arrow-up"></i>
                                            +${Math.floor(Math.random() * 12) + 8}%
                                        </div>
                                    </div>
                                    <div class="stat-number" id="ordersCount">${randomOrders}</div>
                                    <div class="stat-label">Commandes Actives</div>
                                </div>

                                <div class="advanced-stat-card clickable" data-page="quotes">
                                    <div class="stat-header">
                                        <div class="stat-icon" style="background: #2563eb;">
                                            <i class="fas fa-file-invoice"></i>
                                        </div>
                                        <div class="stat-trend positive">
                                            <i class="fas fa-arrow-up"></i>
                                            +${Math.floor(Math.random() * 10) + 5}%
                                        </div>
                                    </div>
                                    <div class="stat-number" id="quotesCount">${randomQuotes}</div>
                                    <div class="stat-label">Devis en Cours</div>
                                </div>

                                <div class="advanced-stat-card clickable" data-page="payments">
                                    <div class="stat-header">
                                        <div class="stat-icon" style="background: #1e40af;">
                                            <i class="fas fa-credit-card"></i>
                                        </div>
                                        <div class="stat-trend positive">
                                            <i class="fas fa-arrow-up"></i>
                                            +${Math.floor(Math.random() * 15) + 10}%
                                        </div>
                                    </div>
                                    <div class="stat-number" id="paymentsTotal">${randomRevenue.toLocaleString()}€</div>
                                    <div class="stat-label">Chiffre d'Affaires</div>
                                </div>

                                <div class="advanced-stat-card">
                                    <div class="stat-header">
                                        <div class="stat-icon" style="background: #93c5fd;">
                                            <i class="fas fa-bell"></i>
                                        </div>
                                        <div class="stat-trend positive">
                                            <i class="fas fa-arrow-up"></i>
                                            +${Math.floor(Math.random() * 6) + 2}%
                                        </div>
                                    </div>
                                    <div class="stat-number" id="notificationsCount">${Math.floor(Math.random() * 9) + 3}</div>
                                    <div class="stat-label">Notifications</div>
                                </div>
                            </div>
                        </div>

                        <!-- Performance Section -->
                        <div class="dashboard-section">
                            <h2 class="section-title">
                                <i class="fas fa-analytics"></i>
                                Performance & Analyses
                            </h2>
                            <div class="dashboard-grid">
                                <div class="dashboard-card">
                                    <div class="card-header">
                                        <h3><i class="fas fa-chart-area"></i> Évolution des Ventes</h3>
                                        <span class="card-badge">+${Math.floor(Math.random() * 15) + 15}%</span>
                                    </div>
                                    <div class="chart-container">
                                        <div class="chart-placeholder">
                                            <div class="chart-title">Chiffre d'affaires mensuel</div>
                                            <div class="chart-bars">
                                                <div class="chart-bar" style="height: ${Math.floor(Math.random() * 60) + 30}%;">
                                                    <div class="bar-value">${Math.floor(Math.random() * 20) + 5}K€</div>
                                                </div>
                                                <div class="chart-bar" style="height: ${Math.floor(Math.random() * 60) + 30}%;">
                                                    <div class="bar-value">${Math.floor(Math.random() * 20) + 5}K€</div>
                                                </div>
                                                <div class="chart-bar" style="height: ${Math.floor(Math.random() * 60) + 30}%;">
                                                    <div class="bar-value">${Math.floor(Math.random() * 20) + 5}K€</div>
                                                </div>
                                                <div class="chart-bar" style="height: ${Math.floor(Math.random() * 60) + 30}%;">
                                                    <div class="bar-value">${Math.floor(Math.random() * 20) + 5}K€</div>
                                                </div>
                                                <div class="chart-bar" style="height: ${Math.floor(Math.random() * 60) + 30}%;">
                                                    <div class="bar-value">${Math.floor(Math.random() * 20) + 5}K€</div>
                                                </div>
                                                <div class="chart-bar" style="height: ${Math.floor(Math.random() * 60) + 30}%;">
                                                    <div class="bar-value">${Math.floor(Math.random() * 20) + 5}K€</div>
                                                </div>
                                                <div class="chart-bar" style="height: ${Math.floor(Math.random() * 60) + 30}%;">
                                                    <div class="bar-value">${Math.floor(Math.random() * 20) + 5}K€</div>
                                                </div>
                                            </div>
                                            <div class="chart-labels">
                                                <span>Jan</span><span>Fév</span><span>Mar</span><span>Avr</span>
                                                <span>Mai</span><span>Jun</span><span>Jul</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div class="dashboard-card">
                                    <div class="card-header">
                                        <h3><i class="fas fa-users"></i> Activité Client</h3>
                                        <span class="card-badge">Live</span>
                                    </div>
                                    <div class="activity-list">
                                        <div class="activity-item">
                                            <div class="activity-icon">
                                                <i class="fas fa-shopping-cart"></i>
                                            </div>
                                            <div class="activity-content">
                                                <div class="activity-text">Nouvelle commande #CMD-2024-${Math.floor(Math.random() * 9000) + 1000}</div>
                                                <div class="activity-time">Il y a ${Math.floor(Math.random() * 60) + 1} min</div>
                                            </div>
                                        </div>
                                        <div class="activity-item">
                                            <div class="activity-icon">
                                                <i class="fas fa-file-invoice"></i>
                                            </div>
                                            <div class="activity-content">
                                                <div class="activity-text">Devis généré pour projet Alpha</div>
                                                <div class="activity-time">Il y a ${Math.floor(Math.random() * 120) + 1} min</div>
                                            </div>
                                        </div>
                                        <div class="activity-item">
                                            <div class="activity-icon">
                                                <i class="fas fa-credit-card"></i>
                                            </div>
                                            <div class="activity-content">
                                                <div class="activity-text">Paiement reçu: ${Math.floor(Math.random() * 4500) + 500}€</div>
                                                <div class="activity-time">Il y a ${Math.floor(Math.random() * 180) + 1} min</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div class="dashboard-card">
                                    <div class="card-header">
                                        <h3><i class="fas fa-trophy"></i> Objectifs du Mois</h3>
                                        <span class="card-badge">${Math.floor(Math.random() * 30) + 65}%</span>
                                    </div>
                                    <div style="padding: 20px 0;">
                                        <div class="objective-item">
                                            <div class="objective-header">
                                                <span class="objective-name">Commandes</span>
                                                <span class="objective-percentage">${Math.floor(Math.random() * 30) + 60}%</span>
                                            </div>
                                            <div class="objective-progress">
                                                <div class="progress-bar">
                                                    <div class="progress-fill" style="width: ${Math.floor(Math.random() * 30) + 60}%; background: linear-gradient(90deg, #3b82f6, #2563eb);"></div>
                                                </div>
                                            </div>
                                        </div>
                                        <div class="objective-item">
                                            <div class="objective-header">
                                                <span class="objective-name">Chiffre d'affaires</span>
                                                <span class="objective-percentage">${Math.floor(Math.random() * 25) + 70}%</span>
                                            </div>
                                            <div class="objective-progress">
                                                <div class="progress-bar">
                                                    <div class="progress-fill" style="width: ${Math.floor(Math.random() * 25) + 70}%; background: linear-gradient(90deg, #3b82f6, #2563eb);"></div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div class="dashboard-card">
                                    <div class="card-header">
                                        <h3><i class="fas fa-rocket"></i> Actions Rapides</h3>
                                        <span class="card-badge">Favoris</span>
                                    </div>
                                    <div class="quick-actions">
                                        <a href="#" class="action-btn" data-page="orders">
                                            <i class="fas fa-shopping-cart"></i>
                                            <span>Nouvelle Commande</span>
                                        </a>
                                        <a href="#" class="action-btn" data-page="quotes">
                                            <i class="fas fa-file-invoice"></i>
                                            <span>Demander un Devis</span>
                                        </a>
                                        <a href="#" class="action-btn" data-page="catalog">
                                            <i class="fas fa-boxes"></i>
                                            <span>Explorer le Catalogue</span>
                                        </a>
                                        <a href="#" class="action-btn" data-page="support">
                                            <i class="fas fa-headset"></i>
                                            <span>Support Technique</span>
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Ajouter l'indicateur visuel
        this.addDemoIndicator();
        
        // Réinitialiser les event listeners pour la navigation
        this.setupDashboardNavigation();
        
        console.log('✅ Mode démo activé');
    }

    loadDemoData() {
        // Charger des statistiques démo réalistes avec valeurs dynamiques
        this.updateStats({
            orders: this.getRandomNumber(20, 45),
            quotes: this.getRandomNumber(8, 18),
            payments: this.getRandomNumber(15000, 35000),
            notifications: this.getRandomNumber(3, 12)
        });

        // Démarrer les animations de mise à jour en temps réel
        this.startLiveUpdates();
    }

    startLiveUpdates() {
        // Mettre à jour les statistiques toutes les 5 secondes
        setInterval(() => {
            const elements = {
                ordersCount: document.getElementById('ordersCount'),
                quotesCount: document.getElementById('quotesCount'),
                paymentsTotal: document.getElementById('paymentsTotal'),
                notificationsCount: document.getElementById('notificationsCount')
            };

            Object.keys(elements).forEach(key => {
                const element = elements[key];
                if (element) {
                    let newValue;
                    switch(key) {
                        case 'ordersCount':
                            newValue = this.getRandomNumber(20, 45);
                            break;
                        case 'quotesCount':
                            newValue = this.getRandomNumber(8, 18);
                            break;
                        case 'paymentsTotal':
                            newValue = this.getRandomNumber(15000, 35000).toLocaleString() + '€';
                            break;
                        case 'notificationsCount':
                            newValue = this.getRandomNumber(3, 12);
                            break;
                    }
                    
                    // Animation de changement de valeur
                    element.style.transform = 'scale(1.1)';
                    element.style.color = '#3b82f6';
                    setTimeout(() => {
                        element.textContent = newValue;
                        element.style.transform = 'scale(1)';
                        element.style.color = '';
                    }, 200);
                }
            });
        }, 5000);
    }

    // Helper functions for dynamic content generation
    getRandomNumber(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    generateMiniChart() {
        const points = [];
        for (let i = 0; i < 7; i++) {
            points.push(this.getRandomNumber(20, 80));
        }
        return `
            <svg viewBox="0 0 100 30" style="width: 100%; height: 30px;">
                <polyline 
                    points="${points.map((p, i) => `${i * 16},${30 - (p * 0.3)}`).join(' ')}"
                    fill="none" 
                    stroke="#3b82f6" 
                    stroke-width="2"
                />
            </svg>
        `;
    }

    generateTimeline() {
        const events = [
            'Commande reçue',
            'Devis envoyé',
            'Paiement confirmé',
            'Livraison prévue',
            'Support contacté'
        ];
        const randomEvents = events.sort(() => 0.5 - Math.random()).slice(0, 3);
        
        return randomEvents.map((event, index) => `
            <div class="timeline-item" style="animation-delay: ${index * 0.2}s;">
                <div class="timeline-dot"></div>
                <div class="timeline-content">
                    <div class="timeline-text">${event}</div>
                    <div class="timeline-time">${this.getRandomNumber(1, 30)} min</div>
                </div>
            </div>
        `).join('');
    }

    generateChartBars() {
        const months = 7;
        let bars = '';
        for (let i = 0; i < months; i++) {
            const height = this.getRandomNumber(30, 90);
            bars += `
                <div class="chart-bar" style="height: ${height}%; animation-delay: ${i * 0.1}s;">
                    <div class="bar-value">${this.getRandomNumber(5, 25)}K€</div>
                </div>
            `;
        }
        return bars;
    }

    generateActivityList() {
        const activities = [
            { icon: 'shopping-cart', text: 'Nouvelle commande #CMD-2024-' + this.getRandomNumber(1000, 9999), time: this.getRandomNumber(1, 60) + ' min' },
            { icon: 'file-invoice', text: 'Devis généré pour projet ' + ['Alpha', 'Beta', 'Gamma', 'Delta'][this.getRandomNumber(0, 3)], time: this.getRandomNumber(1, 120) + ' min' },
            { icon: 'credit-card', text: 'Paiement reçu: ' + this.getRandomNumber(500, 5000) + '€', time: this.getRandomNumber(1, 180) + ' min' },
            { icon: 'bell', text: 'Notification système', time: this.getRandomNumber(1, 240) + ' min' },
            { icon: 'headset', text: 'Ticket support résolu', time: this.getRandomNumber(1, 300) + ' min' }
        ];

        return activities.slice(0, this.getRandomNumber(3, 5)).map((activity, index) => `
            <div class="activity-item" style="animation-delay: ${index * 0.15}s;">
                <div class="activity-icon">
                    <i class="fas fa-${activity.icon}"></i>
                </div>
                <div class="activity-content">
                    <div class="activity-text">${activity.text}</div>
                    <div class="activity-time">Il y a ${activity.time}</div>
                </div>
            </div>
        `).join('');
    }

    generateObjectives() {
        const objectives = [
            { name: 'Commandes', current: this.getRandomNumber(60, 90), target: 100 },
            { name: 'Chiffre d\'affaires', current: this.getRandomNumber(70, 95), target: 100 },
            { name: 'Satisfaction client', current: this.getRandomNumber(80, 98), target: 100 },
            { name: 'Nouveaux prospects', current: this.getRandomNumber(40, 80), target: 100 }
        ];

        return objectives.map((obj, index) => `
            <div class="objective-item" style="animation-delay: ${index * 0.1}s;">
                <div class="objective-header">
                    <span class="objective-name">${obj.name}</span>
                    <span class="objective-percentage">${obj.current}%</span>
                </div>
                <div class="objective-progress">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${obj.current}%; background: linear-gradient(90deg, #3b82f6, #2563eb);"></div>
                    </div>
                </div>
            </div>
        `).join('');
    }

    setupNavigationListeners() {
        // Navigation pour les liens de la sidebar
        const navLinks = document.querySelectorAll('.nav-link, .quick-link');
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = e.currentTarget.getAttribute('data-page');
                this.navigateToPage(page);
            });
        });

        // Navigation pour les cartes cliquables
        const clickableCards = document.querySelectorAll('.advanced-stat-card.clickable');
        clickableCards.forEach(card => {
            card.addEventListener('click', (e) => {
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

    setupNavigationListeners() {
        this.setupDashboardNavigation();
    }

    navigateToPage(page) {
        console.log('🔄 Navigation vers la page:', page);
        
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
                this.showDashboard();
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

    showDashboard() {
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
                </h2>`;
                <div class="advanced-stats">
                    <div class="advanced-stat-card clickable" data-page="orders">
                        <div class="stat-header">
                            <div class="stat-icon" style="background: #3b82f6;">
                                <i class="fas fa-shopping-cart"></i>
                            </div>
                            <div class="stat-trend positive">
                                <i class="fas fa-arrow-up"></i>
                                +${this.getRandomNumber(8, 20)}%
                            </div>
                        </div>
                        <div class="stat-number" id="ordersCount">${this.getRandomNumber(20, 45)}</div>
                        <div class="stat-label">Commandes Actives</div>
                    </div>
                    <div class="advanced-stat-card clickable" data-page="quotes">
                        <div class="stat-header">
                            <div class="stat-icon" style="background: #2563eb;">
                                <i class="fas fa-file-invoice"></i>
                            </div>
                            <div class="stat-trend positive">
                                <i class="fas fa-arrow-up"></i>
                                +${this.getRandomNumber(5, 15)}%
                            </div>
                        </div>
                        <div class="stat-number" id="quotesCount">${this.getRandomNumber(8, 18)}</div>
                        <div class="stat-label">Devis en Cours</div>
                    </div>
                    <div class="advanced-stat-card clickable" data-page="payments">
                        <div class="stat-header">
                            <div class="stat-icon" style="background: #1e40af;">
                                <i class="fas fa-credit-card"></i>
                            </div>
                            <div class="stat-trend positive">
                                <i class="fas fa-arrow-up"></i>
                                +${this.getRandomNumber(10, 25)}%
                            </div>
                        </div>
                        <div class="stat-number" id="paymentsTotal">${this.getRandomNumber(15000, 35000).toLocaleString()}€</div>
                        <div class="stat-label">Chiffre d'Affaires</div>
                    </div>
                    <div class="advanced-stat-card">
                        <div class="stat-header">
                            <div class="stat-icon" style="background: #93c5fd;">
                                <i class="fas fa-bell"></i>
                            </div>
                            <div class="stat-trend positive">
                                <i class="fas fa-arrow-up"></i>
                                +${this.getRandomNumber(2, 8)}%
                            </div>
                        </div>
                        <div class="stat-number" id="notificationsCount">${this.getRandomNumber(3, 12)}</div>
                        <div class="stat-label">Notifications</div>
                    </div>
                </div>
            </div>
        `;
        this.setupNavigationListeners();
    }

    showOrdersPage(pageTitle, content) {
        pageTitle.innerHTML = '<i class="fas fa-shopping-cart"></i> Mes Commandes';
        
        const ordersList = `
            <div class="order-item">
                <div class="order-header">
                    <div class="order-number">#CMD-2024-${Math.floor(Math.random() * 9000) + 1000}</div>
                    <div class="order-status delivered">✓ Livrée</div>
                </div>
                <div class="order-details">
                    <div class="order-info">
                        <div class="order-date">📅 ${new Date().toLocaleDateString('fr-FR')}</div>
                        <div class="order-amount">💰 ${Math.floor(Math.random() * 4500) + 500}€</div>
                        <div class="order-products">📦 Ordinateur Portable Pro + Licence Office</div>
                    </div>
                </div>
                <div class="order-actions">
                    <button class="btn-primary">📄 Facture</button>
                    <button class="btn-secondary">🔄 Renouveler</button>
                    <button class="btn-tertiary">⭐ Évaluer</button>
                </div>
            </div>
            <div class="order-item">
                <div class="order-header">
                    <div class="order-number">#CMD-2024-${Math.floor(Math.random() * 9000) + 1000}</div>
                    <div class="order-status processing">⏳ En cours</div>
                </div>
                <div class="order-details">
                    <div class="order-info">
                        <div class="order-date">📅 ${new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toLocaleDateString('fr-FR')}</div>
                        <div class="order-amount">💰 ${Math.floor(Math.random() * 4500) + 500}€</div>
                        <div class="order-products">📦 Serveur Enterprise + Support Premium</div>
                    </div>
                </div>
                <div class="order-actions">
                    <button class="btn-primary">📍 Suivre</button>
                    <button class="btn-secondary">✏️ Modifier</button>
                    <button class="btn-warning">❌ Annuler</button>
                </div>
            </div>
            <div class="order-item">
                <div class="order-header">
                    <div class="order-number">#CMD-2024-${Math.floor(Math.random() * 9000) + 1000}</div>
                    <div class="order-status pending">⏰ En attente</div>
                </div>
                <div class="order-details">
                    <div class="order-info">
                        <div class="order-date">📅 ${new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toLocaleDateString('fr-FR')}</div>
                        <div class="order-amount">💰 ${Math.floor(Math.random() * 4500) + 500}€</div>
                        <div class="order-products">📦 Solution Cloud + Formation</div>
                    </div>
                </div>
                <div class="order-actions">
                    <button class="btn-primary">💳 Payer</button>
                    <button class="btn-secondary">✏️ Modifier</button>
                    <button class="btn-warning">❌ Annuler</button>
                </div>
            </div>
            <div class="order-item">
                <div class="order-header">
                    <div class="order-number">#CMD-2024-${Math.floor(Math.random() * 9000) + 1000}</div>
                    <div class="order-status delivered">✓ Livrée</div>
                </div>
                <div class="order-details">
                    <div class="order-info">
                        <div class="order-date">📅 ${new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toLocaleDateString('fr-FR')}</div>
                        <div class="order-amount">💰 ${Math.floor(Math.random() * 4500) + 500}€</div>
                        <div class="order-products">📦 Équipement Réseau + Installation</div>
                    </div>
                </div>
                <div class="order-actions">
                    <button class="btn-primary">📄 Facture</button>
                    <button class="btn-secondary">🔄 Renouveler</button>
                    <button class="btn-success">⭐ Évaluer</button>
                </div>
            </div>
        `;

        const statusOverview = `
            <div class="status-card delivered">
                <div class="status-icon">✅</div>
                <div class="status-info">
                    <div class="status-count">${Math.floor(Math.random() * 20) + 15}</div>
                    <div class="status-label">Livrées</div>
                </div>
            </div>
            <div class="status-card processing">
                <div class="status-icon">⏳</div>
                <div class="status-info">
                    <div class="status-count">${Math.floor(Math.random() * 10) + 5}</div>
                    <div class="status-label">En cours</div>
                </div>
            </div>
            <div class="status-card pending">
                <div class="status-icon">⏰</div>
                <div class="status-info">
                    <div class="status-count">${Math.floor(Math.random() * 5) + 2}</div>
                    <div class="status-label">En attente</div>
                </div>
            </div>
            <div class="status-card total">
                <div class="status-icon">📊</div>
                <div class="status-info">
                    <div class="status-count">${Math.floor(Math.random() * 50) + 30}</div>
                    <div class="status-label">Total</div>
                </div>
            </div>
        `;

        const quickActions = `
            <div class="quick-action-card">
                <button class="quick-action-btn new-order">
                    <div class="action-icon">🛒</div>
                    <div class="action-text">Nouvelle Commande</div>
                </button>
            </div>
            <div class="quick-action-card">
                <button class="quick-action-btn track-order">
                    <div class="action-icon">📍</div>
                    <div class="action-text">Suivre une Commande</div>
                </button>
            </div>
            <div class="quick-action-card">
                <button class="quick-action-btn order-history">
                    <div class="action-icon">📋</div>
                    <div class="action-text">Historique Complet</div>
                </button>
            </div>
        `;

        content.innerHTML = `
            <div class="dashboard-section">
                <h2 class="section-title">
                    <i class="fas fa-shopping-cart"></i>
                    Gestion des Commandes
                </h2>
                
                <div class="orders-overview">
                    ${statusOverview}
                </div>

                <div class="dashboard-grid">
                    <div class="dashboard-card orders-main">
                        <div class="card-header">
                            <h3><i class="fas fa-list"></i> Commandes Récentes</h3>
                            <div class="card-filters">
                                <select class="filter-select">
                                    <option>Toutes</option>
                                    <option>En cours</option>
                                    <option>Livrées</option>
                                    <option>En attente</option>
                                </select>
                            </div>
                        </div>
                        <div class="orders-list">
                            ${ordersList}
                        </div>
                    </div>
                    
                    <div class="dashboard-card actions-sidebar">
                        <div class="card-header">
                            <h3><i class="fas fa-rocket"></i> Actions Rapides</h3>
                        </div>
                        <div class="quick-actions-grid">
                            ${quickActions}
                        </div>
                    </div>
                </div>
            </div>
        `;
        this.setupNavigationListeners();
    }

    showQuotesPage(pageTitle, content) {
        pageTitle.innerHTML = '<i class="fas fa-file-invoice"></i> Mes Devis';
        
        const quotesList = `
            <div class="quote-item">
                <div class="quote-header">
                    <div class="quote-number">📋 DEVIS-${Math.floor(Math.random() * 900) + 100}</div>
                    <div class="quote-status pending">⏰ En attente</div>
                </div>
                <div class="quote-details">
                    <div class="quote-info">
                        <div class="quote-project">🚀 Projet Alpha - Infrastructure Cloud</div>
                        <div class="quote-amount">💰 ${Math.floor(Math.random() * 15000) + 5000}€</div>
                        <div class="quote-date">📅 Créé le ${new Date(Date.now() - Math.floor(Math.random() * 10) * 24 * 60 * 60 * 1000).toLocaleDateString('fr-FR')}</div>
                        <div class="quote-validity">⏳ Valide jusqu'au ${new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('fr-FR')}</div>
                    </div>
                </div>
                <div class="quote-actions">
                    <button class="btn-primary">👁️ Voir Détails</button>
                    <button class="btn-success">✅ Accepter</button>
                    <button class="btn-secondary">📄 Télécharger PDF</button>
                </div>
            </div>
            <div class="quote-item">
                <div class="quote-header">
                    <div class="quote-number">📋 DEVIS-${Math.floor(Math.random() * 900) + 100}</div>
                    <div class="quote-status approved">✅ Validé</div>
                </div>
                <div class="quote-details">
                    <div class="quote-info">
                        <div class="quote-project">🏢 Projet Beta - Système ERP</div>
                        <div class="quote-amount">💰 ${Math.floor(Math.random() * 25000) + 10000}€</div>
                        <div class="quote-date">📅 Validé le ${new Date(Date.now() - Math.floor(Math.random() * 20) * 24 * 60 * 60 * 1000).toLocaleDateString('fr-FR')}</div>
                        <div class="quote-progress">🔄 Commande en préparation</div>
                    </div>
                </div>
                <div class="quote-actions">
                    <button class="btn-primary">📦 Suivre Commande</button>
                    <button class="btn-secondary">📄 Facture</button>
                    <button class="btn-tertiary">📞 Contact</button>
                </div>
            </div>
            <div class="quote-item">
                <div class="quote-header">
                    <div class="quote-number">📋 DEVIS-${Math.floor(Math.random() * 900) + 100}</div>
                    <div class="quote-status expired">❌ Expiré</div>
                </div>
                <div class="quote-details">
                    <div class="quote-info">
                        <div class="quote-project">🔒 Projet Gamma - Sécurité Réseau</div>
                        <div class="quote-amount">💰 ${Math.floor(Math.random() * 12000) + 3000}€</div>
                        <div class="quote-date">📅 Expiré le ${new Date(Date.now() - Math.floor(Math.random() * 15) * 24 * 60 * 60 * 1000).toLocaleDateString('fr-FR')}</div>
                        <div class="quote-expired">⚠️ Devis non utilisé</div>
                    </div>
                </div>
                <div class="quote-actions">
                    <button class="btn-primary">🔄 Renouveler</button>
                    <button class="btn-secondary">✏️ Modifier</button>
                    <button class="btn-tertiary">📞 Discuter</button>
                </div>
            </div>
            <div class="quote-item">
                <div class="quote-header">
                    <div class="quote-number">📋 DEVIS-${Math.floor(Math.random() * 900) + 100}</div>
                    <div class="quote-status draft">📝 Brouillon</div>
                </div>
                <div class="quote-details">
                    <div class="quote-info">
                        <div class="quote-project">💻 Projet Delta - Poste de Travail</div>
                        <div class="quote-amount">💰 ${Math.floor(Math.random() * 8000) + 2000}€</div>
                        <div class="quote-date">📅 Créé le ${new Date().toLocaleDateString('fr-FR')}</div>
                        <div class="quote-status-info">✏️ En cours de finalisation</div>
                    </div>
                </div>
                <div class="quote-actions">
                    <button class="btn-primary">✏️ Compléter</button>
                    <button class="btn-secondary">👁️ Aperçu</button>
                    <button class="btn-warning">🗑️ Supprimer</button>
                </div>
            </div>
        `;

        const quotesStats = `
            <div class="stats-card pending">
                <div class="stats-icon">⏰</div>
                <div class="stats-info">
                    <div class="stats-count">${Math.floor(Math.random() * 8) + 3}</div>
                    <div class="stats-label">En attente</div>
                </div>
            </div>
            <div class="stats-card approved">
                <div class="stats-icon">✅</div>
                <div class="stats-info">
                    <div class="stats-count">${Math.floor(Math.random() * 12) + 5}</div>
                    <div class="stats-label">Validés</div>
                </div>
            </div>
            <div class="stats-card expired">
                <div class="stats-icon">❌</div>
                <div class="stats-info">
                    <div class="stats-count">${Math.floor(Math.random() * 5) + 1}</div>
                    <div class="stats-label">Expirés</div>
                </div>
            </div>
            <div class="stats-card total-value">
                <div class="stats-icon">💰</div>
                <div class="stats-info">
                    <div class="stats-count">${Math.floor(Math.random() * 150000) + 50000}€</div>
                    <div class="stats-label">Valeur totale</div>
                </div>
            </div>
        `;

        const quickQuoteActions = `
            <div class="quick-quote-card">
                <button class="quick-quote-btn new-quote">
                    <div class="quote-action-icon">📝</div>
                    <div class="quote-action-text">Nouveau Devis</div>
                    <div class="quote-action-desc">Demander une estimation</div>
                </button>
            </div>
            <div class="quick-quote-card">
                <button class="quick-quote-btn upload-specs">
                    <div class="quote-action-icon">📤</div>
                    <div class="quote-action-text">Cahier des Charges</div>
                    <div class="quote-action-desc">Télécharger un document</div>
                </button>
            </div>
            <div class="quick-quote-card">
                <button class="quick-quote-btn template-quote">
                    <div class="quote-action-icon">📋</div>
                    <div class="quote-action-text">Modèle Rapide</div>
                    <div class="quote-action-desc">Utiliser un template</div>
                </button>
            </div>
        `;

        content.innerHTML = `
            <div class="dashboard-section">
                <h2 class="section-title">
                    <i class="fas fa-file-invoice"></i>
                    Gestion des Devis
                </h2>
                
                <div class="quotes-overview">
                    ${quotesStats}
                </div>

                <div class="dashboard-grid">
                    <div class="dashboard-card quotes-main">
                        <div class="card-header">
                            <h3><i class="fas fa-file-alt"></i> Mes Devis</h3>
                            <div class="card-filters">
                                <select class="filter-select">
                                    <option>Tous</option>
                                    <option>En attente</option>
                                    <option>Validés</option>
                                    <option>Expirés</option>
                                    <option>Brouillons</option>
                                </select>
                            </div>
                        </div>
                        <div class="quotes-list">
                            ${quotesList}
                        </div>
                    </div>
                    
                    <div class="dashboard-card quotes-actions">
                        <div class="card-header">
                            <h3><i class="fas fa-plus-circle"></i> Actions Rapides</h3>
                        </div>
                        <div class="quick-quotes-grid">
                            ${quickQuoteActions}
                        </div>
                    </div>
                </div>
            </div>
        `;
        this.setupNavigationListeners();
    }

    showCatalogPage(pageTitle, content) {
        pageTitle.innerHTML = '<i class="fas fa-boxes"></i> Catalogue Produits';
        
        const catalogItems = `
            <div class="catalog-item">
                <div class="item-image">
                    <i class="fas fa-laptop"></i>
                </div>
                <div class="item-info">
                    <h4>Ordinateur Portable Pro</h4>
                    <p class="item-price">${Math.floor(Math.random() * 4500) + 500}€</p>
                    <button class="item-btn">Ajouter au Panier</button>
                </div>
            </div>
            <div class="catalog-item">
                <div class="item-image">
                    <i class="fas fa-server"></i>
                </div>
                <div class="item-info">
                    <h4>Serveur Enterprise</h4>
                    <p class="item-price">${Math.floor(Math.random() * 4500) + 500}€</p>
                    <button class="item-btn">Ajouter au Panier</button>
                </div>
            </div>
            <div class="catalog-item">
                <div class="item-image">
                    <i class="fas fa-code"></i>
                </div>
                <div class="item-info">
                    <h4>Logiciel de Gestion</h4>
                    <p class="item-price">${Math.floor(Math.random() * 4500) + 500}€</p>
                    <button class="item-btn">Ajouter au Panier</button>
                </div>
            </div>
            <div class="catalog-item">
                <div class="item-image">
                    <i class="fas fa-cloud"></i>
                </div>
                <div class="item-info">
                    <h4>Solution Cloud</h4>
                    <p class="item-price">${Math.floor(Math.random() * 4500) + 500}€</p>
                    <button class="item-btn">Ajouter au Panier</button>
                </div>
            </div>
            <div class="catalog-item">
                <div class="item-image">
                    <i class="fas fa-network-wired"></i>
                </div>
                <div class="item-info">
                    <h4>Équipement Réseau</h4>
                    <p class="item-price">${Math.floor(Math.random() * 4500) + 500}€</p>
                    <button class="item-btn">Ajouter au Panier</button>
                </div>
            </div>
            <div class="catalog-item">
                <div class="item-image">
                    <i class="fas fa-shield-alt"></i>
                </div>
                <div class="item-info">
                    <h4>Système de Sécurité</h4>
                    <p class="item-price">${Math.floor(Math.random() * 4500) + 500}€</p>
                    <button class="item-btn">Ajouter au Panier</button>
                </div>
            </div>
        `;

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
                    <button class="action-btn" style="padding: 10px 20px;">
                        <i class="fas fa-search"></i>
                        <span>Rechercher</span>
                    </button>
                </div>
                <div class="catalog-grid">
                    ${catalogItems}
                </div>
            </div>
        `;
        this.setupNavigationListeners();
    }

    showPaymentsPage(pageTitle, content) {
        pageTitle.innerHTML = '<i class="fas fa-credit-card"></i> Paiements';
        
        const paymentsList = `
            <div class="payment-item">
                <div class="payment-header">
                    <div class="payment-id">💳 PAY-${Math.floor(Math.random() * 9000) + 1000}</div>
                    <div class="payment-status success">✅ Payé</div>
                </div>
                <div class="payment-details">
                    <div class="payment-info">
                        <div class="payment-date">📅 ${new Date().toLocaleDateString('fr-FR')}</div>
                        <div class="payment-amount">💰 ${Math.floor(Math.random() * 4500) + 500}€</div>
                        <div class="payment-method">💳 Carte **** 4532</div>
                        <div class="payment-description">📦 Commande #CMD-2024-${Math.floor(Math.random() * 9000) + 1000}</div>
                    </div>
                </div>
                <div class="payment-actions">
                    <button class="btn-primary">📄 Reçu</button>
                    <button class="btn-secondary">📧 Email</button>
                </div>
            </div>
            <div class="payment-item">
                <div class="payment-header">
                    <div class="payment-id">💳 PAY-${Math.floor(Math.random() * 9000) + 1000}</div>
                    <div class="payment-status pending">⏳ En attente</div>
                </div>
                <div class="payment-details">
                    <div class="payment-info">
                        <div class="payment-date">📅 ${new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toLocaleDateString('fr-FR')}</div>
                        <div class="payment-amount">💰 ${Math.floor(Math.random() * 4500) + 500}€</div>
                        <div class="payment-method">🏦 Virement bancaire</div>
                        <div class="payment-description">📋 Devis DEVIS-${Math.floor(Math.random() * 900) + 100}</div>
                    </div>
                </div>
                <div class="payment-actions">
                    <button class="btn-primary">💳 Finaliser</button>
                    <button class="btn-secondary">📞 Support</button>
                </div>
            </div>
            <div class="payment-item">
                <div class="payment-header">
                    <div class="payment-id">💳 PAY-${Math.floor(Math.random() * 9000) + 1000}</div>
                    <div class="payment-status success">✅ Payé</div>
                </div>
                <div class="payment-details">
                    <div class="payment-info">
                        <div class="payment-date">📅 ${new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toLocaleDateString('fr-FR')}</div>
                        <div class="payment-amount">💰 ${Math.floor(Math.random() * 4500) + 500}€</div>
                        <div class="payment-method">💳 Carte **** 1234</div>
                        <div class="payment-description">🔄 Renouvellement abonnement</div>
                    </div>
                </div>
                <div class="payment-actions">
                    <button class="btn-primary">📄 Reçu</button>
                    <button class="btn-secondary">🔄 Renouveler</button>
                </div>
            </div>
        `;

        const paymentsStats = `
            <div class="payment-stats-card success">
                <div class="stats-icon">✅</div>
                <div class="stats-info">
                    <div class="stats-count">${Math.floor(Math.random() * 50) + 20}</div>
                    <div class="stats-label">Paiements réussis</div>
                </div>
            </div>
            <div class="payment-stats-card pending">
                <div class="stats-icon">⏳</div>
                <div class="stats-info">
                    <div class="stats-count">${Math.floor(Math.random() * 8) + 2}</div>
                    <div class="stats-label">En attente</div>
                </div>
            </div>
            <div class="payment-stats-card total-amount">
                <div class="stats-icon">💰</div>
                <div class="stats-info">
                    <div class="stats-count">${Math.floor(Math.random() * 50000) + 25000}€</div>
                    <div class="stats-label">Total payé</div>
                </div>
            </div>
            <div class="payment-stats-card monthly">
                <div class="stats-icon">📊</div>
                <div class="stats-info">
                    <div class="stats-count">${Math.floor(Math.random() * 8000) + 2000}€</div>
                    <div class="stats-label">Ce mois</div>
                </div>
            </div>
        `;

        content.innerHTML = `
            <div class="dashboard-section">
                <h2 class="section-title">
                    <i class="fas fa-credit-card"></i>
                    Gestion des Paiements
                </h2>
                
                <div class="payments-overview">
                    ${paymentsStats}
                </div>

                <div class="dashboard-grid">
                    <div class="dashboard-card payments-main">
                        <div class="card-header">
                            <h3><i class="fas fa-history"></i> Historique des Paiements</h3>
                            <div class="card-filters">
                                <select class="filter-select">
                                    <option>Tous</option>
                                    <option>Réussis</option>
                                    <option>En attente</option>
                                    <option>Échoués</option>
                                </select>
                            </div>
                        </div>
                        <div class="payments-list">
                            ${paymentsList}
                        </div>
                    </div>
                    
                    <div class="dashboard-card payments-sidebar">
                        <div class="card-header">
                            <h3><i class="fas fa-plus"></i> Actions Rapides</h3>
                        </div>
                        <div class="quick-payments-grid">
                            <div class="quick-payment-card">
                                <button class="quick-payment-btn new-payment">
                                    <div class="payment-action-icon">💳</div>
                                    <div class="payment-action-text">Nouveau Paiement</div>
                                </button>
                            </div>
                            <div class="quick-payment-card">
                                <button class="quick-payment-btn auto-payment">
                                    <div class="payment-action-icon">🔄</div>
                                    <div class="payment-action-text">Paiement Auto</div>
                                </button>
                            </div>
                            <div class="quick-payment-card">
                                <button class="quick-payment-btn payment-history">
                                    <div class="payment-action-icon">📋</div>
                                    <div class="payment-action-text">Historique</div>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        this.setupNavigationListeners();
    }

    showSupportPage(pageTitle, content) {
        pageTitle.innerHTML = '<i class="fas fa-headset"></i> Support Client';
        content.innerHTML = `
            <div class="dashboard-section">
                <h2 class="section-title">
                    <i class="fas fa-headset"></i>
                    Centre de Support
                </h2>
                <div class="dashboard-grid">
                    <div class="dashboard-card">
                        <div class="card-header">
                            <h3><i class="fas fa-ticket-alt"></i> Mes Tickets</h3>
                            <span class="card-badge">${this.getRandomNumber(2, 8)} ouverts</span>
                        </div>
                        <div class="tickets-list">
                            ${this.generateTicketsList()}
                        </div>
                    </div>
                    <div class="dashboard-card">
                        <div class="card-header">
                            <h3><i class="fas fa-plus-circle"></i> Nouveau Ticket</h3>
                            <span class="card-badge">Support</span>
                        </div>
                        <div style="padding: 20px;">
                            <button class="action-btn" style="width: 100%; margin: 10px 0;">
                                <i class="fas fa-bug"></i>
                                <span>Signaler un Bug</span>
                            </button>
                            <button class="action-btn" style="width: 100%; margin: 10px 0;">
                                <i class="fas fa-question-circle"></i>
                                <span>Demande d'Information</span>
                            </button>
                            <button class="action-btn" style="width: 100%; margin: 10px 0;">
                                <i class="fas fa-cog"></i>
                                <span>Support Technique</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        this.setupNavigationListeners();
    }

    showProfilePage(pageTitle, content) {
        pageTitle.innerHTML = '<i class="fas fa-user"></i> Mon Profil';
        content.innerHTML = `
            <div class="dashboard-section">
                <h2 class="section-title">
                    <i class="fas fa-user"></i>
                    Informations du Profil
                </h2>
                <div class="dashboard-grid">
                    <div class="dashboard-card">
                        <div class="card-header">
                            <h3><i class="fas fa-id-card"></i> Informations Personnelles</h3>
                            <span class="card-badge">Modifiable</span>
                        </div>
                        <div style="padding: 20px;">
                            <div class="profile-info">
                                <div class="info-item">
                                    <label>Nom complet:</label>
                                    <span>Jean Dupont</span>
                                </div>
                                <div class="info-item">
                                    <label>Email:</label>
                                    <span>jean.dupont@toolconsulting.com</span>
                                </div>
                                <div class="info-item">
                                    <label>Téléphone:</label>
                                    <span>+33 1 23 45 67 89</span>
                                </div>
                                <div class="info-item">
                                    <label>Entreprise:</label>
                                    <span>Tool Consulting SARL</span>
                                </div>
                                <div class="info-item">
                                    <label>ID Client:</label>
                                    <span>DEMO001</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="dashboard-card">
                        <div class="card-header">
                            <h3><i class="fas fa-cog"></i> Paramètres</h3>
                            <span class="card-badge">Configuration</span>
                        </div>
                        <div style="padding: 20px;">
                            <button class="action-btn" style="width: 100%; margin: 10px 0;">
                                <i class="fas fa-edit"></i>
                                <span>Modifier le Profil</span>
                            </button>
                            <button class="action-btn" style="width: 100%; margin: 10px 0;">
                                <i class="fas fa-key"></i>
                                <span>Changer le Mot de Passe</span>
                            </button>
                            <button class="action-btn" style="width: 100%; margin: 10px 0;">
                                <i class="fas fa-bell"></i>
                                <span>Préférences de Notification</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        this.setupNavigationListeners();
    }

    generateOrdersList() {
        const orders = [];
        for (let i = 0; i < this.getRandomNumber(5, 10); i++) {
            const status = ['En cours', 'Expédiée', 'Livrée', 'En attente'][this.getRandomNumber(0, 3)];
            const statusClass = status === 'Livrée' ? 'positive' : status === 'En attente' ? 'negative' : '';
            orders.push(`
                <div class="order-item">
                    <div class="order-header">
                        <span class="order-number">#CMD-2024-${this.getRandomNumber(1000, 9999)}</span>
                        <span class="order-status ${statusClass}">${status}</span>
                    </div>
                    <div class="order-details">
                        <span class="order-date">${new Date(Date.now() - this.getRandomNumber(1, 30) * 24 * 60 * 60 * 1000).toLocaleDateString('fr-FR')}</span>
                        <span class="order-amount">${this.getRandomNumber(500, 5000)}€</span>
                    </div>
                </div>
            `);
        }
        return orders.join('');
    }

    generateOrdersStatus() {
        return `
            <div class="status-item">
                <span class="status-label">En cours</span>
                <span class="status-count">${this.getRandomNumber(5, 15)}</span>
            </div>
            <div class="status-item">
                <span class="status-label">Expédiées</span>
                <span class="status-count">${this.getRandomNumber(8, 20)}</span>
            </div>
            <div class="status-item">
                <span class="status-label">Livrées</span>
                <span class="status-count">${this.getRandomNumber(15, 35)}</span>
            </div>
        `;
    }

    generateQuotesList() {
        const quotes = [];
        for (let i = 0; i < this.getRandomNumber(3, 8); i++) {
            const status = ['En attente', 'Validé', 'Refusé', 'Expiré'][this.getRandomNumber(0, 3)];
            quotes.push(`
                <div class="quote-item">
                    <div class="quote-header">
                        <span class="quote-number">DEVIS-${this.getRandomNumber(100, 999)}</span>
                        <span class="quote-status">${status}</span>
                    </div>
                    <div class="quote-details">
                        <span class="quote-project">Projet ${['Alpha', 'Beta', 'Gamma', 'Delta'][this.getRandomNumber(0, 3)]}</span>
                        <span class="quote-amount">${this.getRandomNumber(1000, 10000)}€</span>
                    </div>
                </div>
            `);
        }
        return quotes.join('');
    }

    generateCatalogItems() {
        const items = [];
        const products = [
            'Ordinateur Portable Pro',
            'Serveur Enterprise',
            'Logiciel de Gestion',
            'Solution Cloud',
            'Équipement Réseau',
            'Système de Sécurité'
        ];
        
        for (let i = 0; i < 6; i++) {
            items.push(`
                <div class="catalog-item">
                    <div class="item-image">
                        <i class="fas fa-${['laptop', 'server', 'code', 'cloud', 'network-wired', 'shield-alt'][i]}"></i>
                    </div>
                    <div class="item-info">
                        <h4>${products[i]}</h4>
                        <p class="item-price">${this.getRandomNumber(500, 5000)}€</p>
                        <button class="item-btn">Ajouter au Panier</button>
                    </div>
                </div>
            `);
        }
        return items.join('');
    }

    generatePaymentsList() {
        const payments = [];
        for (let i = 0; i < this.getRandomNumber(5, 10); i++) {
            payments.push(`
                <div class="payment-item">
                    <div class="payment-header">
                        <span class="payment-date">${new Date(Date.now() - this.getRandomNumber(1, 90) * 24 * 60 * 60 * 1000).toLocaleDateString('fr-FR')}</span>
                        <span class="payment-amount">${this.getRandomNumber(500, 5000)}€</span>
                    </div>
                    <div class="payment-details">
                        <span class="payment-method">Carte bancaire ****${this.getRandomNumber(1000, 9999)}</span>
                        <span class="payment-status positive">Validé</span>
                    </div>
                </div>
            `);
        }
        return payments.join('');
    }

    generateTicketsList() {
        const tickets = [];
        const subjects = [
            'Problème de connexion',
            'Erreur dans la facturation',
            'Demande de formation',
            'Bug dans l\'interface',
            'Question sur les fonctionnalités'
        ];
        
        for (let i = 0; i < this.getRandomNumber(2, 5); i++) {
            const status = ['Ouvert', 'En cours', 'Résolu'][this.getRandomNumber(0, 2)];
            tickets.push(`
                <div class="ticket-item">
                    <div class="ticket-header">
                        <span class="ticket-number">#${this.getRandomNumber(1000, 9999)}</span>
                        <span class="ticket-status">${status}</span>
                    </div>
                    <div class="ticket-details">
                        <span class="ticket-subject">${subjects[this.getRandomNumber(0, subjects.length - 1)]}</span>
                        <span class="ticket-date">${new Date(Date.now() - this.getRandomNumber(1, 7) * 24 * 60 * 60 * 1000).toLocaleDateString('fr-FR')}</span>
                    </div>
                </div>
            `);
        }
        return tickets.join('');
    }

    addDemoIndicator() {
        // Supprimer l'indicateur existant s'il y en a un
        const existingIndicator = document.getElementById('demo-indicator');
        if (existingIndicator) {
            existingIndicator.remove();
        }
        
        // Créer le nouvel indicateur
        const indicator = document.createElement('div');
        indicator.id = 'demo-indicator';
        indicator.style.cssText = `
            position: fixed;
            top: 15px;
            right: 15px;
            background: #3b82f6;
            color: white;
            padding: 10px 18px;
            border-radius: 25px;
            font-size: 13px;
            font-weight: bold;
            z-index: 9999;
            box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3);
            animation: demoIndicatorPulse 2s ease-in-out infinite;
            cursor: pointer;
            transition: all 0.3s ease;
        `;
        indicator.innerHTML = '🎭 MODE DÉMO';
        indicator.title = 'Vous êtes en mode démonstration. Cliquez pour plus d\'informations.';
        
        // Ajouter l'animation CSS
        if (!document.getElementById('demo-indicator-styles')) {
            const style = document.createElement('style');
            style.id = 'demo-indicator-styles';
            style.textContent = `
                @keyframes demoIndicatorPulse {
                    0%, 100% { transform: scale(1); }
                    50% { transform: scale(1.05); }
                }
                #demo-indicator:hover {
                    transform: scale(1.1) !important;
                    box-shadow: 0 6px 20px rgba(255, 107, 53, 0.4) !important;
                }
            `;
            document.head.appendChild(style);
        }
        
        // Ajouter un événement click pour afficher des informations
        indicator.addEventListener('click', () => {
            this.showNotification('Mode démo actif - Toutes les données sont fictives et à des fins de démonstration uniquement.', 'info');
        });
        
        document.body.appendChild(indicator);
    }

    resetLoginButton() {
        const loginBtn = document.getElementById('microsoft-login-btn');
        const spinner = document.getElementById('loadingSpinner');
        const btnText = document.getElementById('btnText');
        
        if (spinner && btnText) {
            spinner.style.display = 'none';
            btnText.textContent = 'Se connecter avec Microsoft';
            loginBtn.disabled = false;
        }
    }

    showLoginSpinner() {
        const spinner = document.getElementById('loadingSpinner');
        const btnText = document.getElementById('btnText');
        const loginBtn = document.getElementById('microsoft-login-btn');
        
        if (spinner && btnText) {
            spinner.style.display = 'block';
            btnText.textContent = 'Connexion en cours...';
            loginBtn.disabled = true;
        }
    }

    handleLoginSuccess(response) {
        console.log('✅ Connexion réussie:', response);
        
        this.currentUser = {
            id: response.account.homeAccountId,
            name: response.account.name,
            email: response.account.username,
            customer_id: null,
            status: 'active'
        };
        
        // Stocker le token
        localStorage.setItem('authToken', response.accessToken);
        
        // Afficher le dashboard
        this.showDashboard();
        
        // Réinitialiser le bouton
        this.resetLoginButton();
        
        // Notification de succès
        this.showNotification('Connexion réussie !', 'success');
    }

    async loadStats() {
        try {
            // Simuler un appel API
            console.log('📊 Chargement des statistiques...');
            
            // En mode démo, utiliser des données fictives
            if (this.currentUser && this.currentUser.id === 'demo-user') {
                this.loadDemoData();
                return;
            }
            
            // Ici, vous pourriez faire un appel à votre API
            const response = await fetch('/Portailclient/backend/api/stats.php', {
                headers: {
                    'Authorization': 'Bearer ' + localStorage.getItem('authToken')
                }
            });
            
            if (response.ok) {
                const stats = await response.json();
                this.updateStats(stats.data);
            }
        } catch (error) {
            console.error('❌ Erreur de chargement des statistiques:', error);
            // Utiliser des données par défaut
            this.updateStats({
                orders: 15,
                quotes: 8,
                payments: 12450,
                notifications: 5
            });
        }
    }

    updateStats(stats) {
        // Mettre à jour les compteurs du dashboard
        const ordersCount = document.getElementById('ordersCount');
        const quotesCount = document.getElementById('quotesCount');
        const paymentsTotal = document.getElementById('paymentsTotal');
        const notificationsCount = document.getElementById('notificationsCount');

        if (ordersCount) ordersCount.textContent = stats.orders || 0;
        if (quotesCount) quotesCount.textContent = stats.quotes || 0;
        if (paymentsTotal) paymentsTotal.textContent = (stats.payments || 0).toLocaleString() + '€';
        if (notificationsCount) notificationsCount.textContent = stats.notifications || 0;
    }

    logout() {
        console.log('🚪 Déconnexion...');
        
        // Supprimer l'indicateur démo s'il existe
        const demoIndicator = document.getElementById('demo-indicator');
        if (demoIndicator) {
            demoIndicator.remove();
        }
        
        // Nettoyer les données locales
        localStorage.removeItem('authToken');
        this.currentUser = null;
        
        // Déconnexion MSAL si disponible
        
        // Afficher la page de connexion
        this.showLoginPage();
        
        this.showNotification('Déconnexion réussie', 'success');
        console.log('👋 Utilisateur déconnecté');
    }

    cleanUrl() {
        window.history.replaceState({}, document.title, window.location.pathname);
    }

    showNotification(message, type = 'info') {
        console.log(`📢 Notification: ${message} (${type})`);
        
        const notification = document.createElement('div');
        notification.style.cssText = `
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
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.opacity = '1';
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    navigateToPage(page) {
        console.log(`🧭 Navigation vers: ${page}`);
        
        // Masquer toutes les pages
        const allPages = document.querySelectorAll('.page-content');
        allPages.forEach(p => p.style.display = 'none');
        
        // Afficher la page demandée
        const targetPage = document.getElementById(`${page}-content`);
        if (targetPage) {
            targetPage.style.display = 'block';
        }
        
        // Mettre à jour la navigation active
        const allNavLinks = document.querySelectorAll('.nav-link');
        allNavLinks.forEach(link => link.classList.remove('active'));
        
        const activeNavLink = document.querySelector(`[data-page="${page}"]`);
        if (activeNavLink) {
            activeNavLink.classList.add('active');
        }
        
        // Mettre à jour le titre de la page
        this.updatePageTitle(page);
        
        // Charger les données spécifiques à la page
        this.loadPageData(page);
    }

    updatePageTitle(page) {
        const pageTitle = document.getElementById('currentPageTitle');
        if (!pageTitle) return;

        const titles = {
            dashboard: { icon: 'fas fa-chart-bar', title: 'Dashboard' },
            orders: { icon: 'fas fa-shopping-cart', title: 'Commandes' },
            quotes: { icon: 'fas fa-file-invoice', title: 'Devis' },
            catalog: { icon: 'fas fa-boxes', title: 'Catalogue' },
            payments: { icon: 'fas fa-credit-card', title: 'Paiements' },
            support: { icon: 'fas fa-headset', title: 'Support' },
            profile: { icon: 'fas fa-user', title: 'Profil' }
        };

        const pageInfo = titles[page] || titles.dashboard;
        pageTitle.innerHTML = `<i class="${pageInfo.icon}"></i> ${pageInfo.title}`;
    }

    loadPageData(page) {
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
            case 'dashboard':
                this.loadDashboardActivities();
                break;
        }
    }

    loadOrdersData() {
        const ordersGrid = document.getElementById('ordersGrid');
        if (!ordersGrid) return;

        const demoOrders = [
            {
                id: 'CMD-2025-001',
                date: '2025-01-26',
                status: 'confirmed',
                total: 2450.00,
                items: 8,
                statusText: 'Confirmée',
                statusClass: 'confirmed',
                description: 'Équipements informatiques'
            },
            {
                id: 'CMD-2025-002',
                date: '2025-01-24',
                status: 'shipped',
                total: 1890.50,
                items: 5,
                statusText: 'Expédiée',
                statusClass: 'shipped',
                description: 'Matériel de bureau'
            },
            {
                id: 'CMD-2025-003',
                date: '2025-01-22',
                status: 'delivered',
                total: 3200.75,
                items: 12,
                statusText: 'Livrée',
                statusClass: 'delivered',
                description: 'Outils professionnels'
            },
            {
                id: 'CMD-2025-004',
                date: '2025-01-20',
                status: 'pending',
                total: 750.00,
                items: 3,
                statusText: 'En attente',
                statusClass: 'pending',
                description: 'Consommables'
            },
            {
                id: 'CMD-2025-005',
                date: '2025-01-18',
                status: 'delivered',
                total: 4150.25,
                items: 15,
                statusText: 'Livrée',
                statusClass: 'delivered',
                description: 'Équipements réseau'
            }
        ];

        ordersGrid.innerHTML = demoOrders.map(order => `
            <div class="order-card">
                <div class="order-header">
                    <h4>${order.id}</h4>
                    <span class="status ${order.statusClass}">${order.statusText}</span>
                </div>
                <div class="order-details">
                    <p><i class="fas fa-tag"></i> ${order.description}</p>
                    <p><i class="fas fa-calendar"></i> ${new Date(order.date).toLocaleDateString('fr-FR')}</p>
                    <p><i class="fas fa-box"></i> ${order.items} article(s)</p>
                    <p><i class="fas fa-euro-sign"></i> ${order.total.toLocaleString('fr-FR')}€</p>
                </div>
                <div class="order-actions">
                    <button class="btn-secondary">Voir Détails</button>
                    <button class="btn-primary">Télécharger PDF</button>
                </div>
            </div>
        `).join('');
    }

    loadQuotesData() {
        const quotesGrid = document.getElementById('quotesGrid');
        if (!quotesGrid) return;

        const demoQuotes = [
            {
                id: 'DEV-2025-001',
                date: '2025-01-26',
                status: 'pending',
                total: 3500.00,
                validUntil: '2025-02-26',
                statusText: 'En attente',
                statusClass: 'pending'
            },
            {
                id: 'DEV-2025-002',
                date: '2025-01-22',
                status: 'accepted',
                total: 1800.00,
                validUntil: '2025-02-22',
                statusText: 'Accepté',
                statusClass: 'accepted'
            }
        ];

        quotesGrid.innerHTML = demoQuotes.map(quote => `
            <div class="quote-card">
                <div class="quote-header">
                    <h4>${quote.id}</h4>
                    <span class="status ${quote.statusClass}">${quote.statusText}</span>
                </div>
                <div class="quote-details">
                    <p><i class="fas fa-calendar"></i> ${new Date(quote.date).toLocaleDateString('fr-FR')}</p>
                    <p><i class="fas fa-clock"></i> Valide jusqu'au ${new Date(quote.validUntil).toLocaleDateString('fr-FR')}</p>
                    <p><i class="fas fa-euro-sign"></i> ${quote.total.toLocaleString('fr-FR')}€</p>
                </div>
                <div class="quote-actions">
                    <button class="btn-secondary">Voir Détails</button>
                    <button class="btn-primary">Convertir en Commande</button>
                </div>
            </div>
        `).join('');
    }

    loadCatalogData() {
        const catalogGrid = document.getElementById('catalogGrid');
        if (!catalogGrid) return;

        const demoProducts = [
            {
                id: 'PROD-001',
                name: 'Ordinateur Portable Dell Latitude 5520',
                category: 'electronics',
                price: 1299.00,
                stock: 25,
                availability: 'available',
                image: 'https://via.placeholder.com/200x150/4285f4/ffffff?text=Dell+Laptop',
                description: 'Intel Core i7, 16GB RAM, 512GB SSD'
            },
            {
                id: 'PROD-002',
                name: 'Perceuse Bosch Professional GSB 18V-85 C',
                category: 'tools',
                price: 189.99,
                stock: 8,
                availability: 'available',
                image: 'https://via.placeholder.com/200x150/28a745/ffffff?text=Bosch+Drill',
                description: 'Perceuse-visseuse sans fil 18V'
            },
            {
                id: 'PROD-003',
                name: 'Câble Ethernet Cat6 - 50m',
                category: 'materials',
                price: 45.50,
                stock: 3,
                availability: 'limited',
                image: 'https://via.placeholder.com/200x150/ffc107/000000?text=Ethernet+Cable',
                description: 'Câble réseau haute performance'
            },
            {
                id: 'PROD-004',
                name: 'Imprimante HP LaserJet Pro M404dn',
                category: 'electronics',
                price: 299.00,
                stock: 0,
                availability: 'unavailable',
                image: 'https://via.placeholder.com/200x150/dc3545/ffffff?text=HP+Printer',
                description: 'Imprimante laser monochrome'
            },
            {
                id: 'PROD-005',
                name: 'Kit Tournevis Precision 32 pièces',
                category: 'tools',
                price: 24.99,
                stock: 50,
                availability: 'available',
                image: 'https://via.placeholder.com/200x150/17a2b8/ffffff?text=Screwdriver+Kit',
                description: 'Kit complet pour réparations'
            },
            {
                id: 'PROD-006',
                name: 'Switch Gigabit 24 ports',
                category: 'electronics',
                price: 159.00,
                stock: 12,
                availability: 'available',
                image: 'https://via.placeholder.com/200x150/6f42c1/ffffff?text=Network+Switch',
                description: 'Switch réseau manageable'
            }
        ];

        catalogGrid.innerHTML = demoProducts.map(product => `
            <div class="product-card">
                <img src="${product.image}" alt="${product.name}" class="product-image">
                <div class="product-info">
                    <h4>${product.name}</h4>
                    <p class="product-description">${product.description}</p>
                    <div class="product-price">${product.price.toLocaleString('fr-FR')}€</div>
                    <div class="product-stock ${product.availability}">
                        ${product.availability === 'available' ? `En stock (${product.stock})` : 
                          product.availability === 'limited' ? `Stock limité (${product.stock})` : 
                          'Indisponible'}
                    </div>
                </div>
                <div class="product-actions">
                    <button class="btn-secondary">Voir Détails</button>
                    <button class="btn-primary" ${product.availability === 'unavailable' ? 'disabled' : ''}>
                        Ajouter au Panier
                    </button>
                </div>
            </div>
        `).join('');
    }

    loadPaymentsData() {
        const paymentsHistory = document.getElementById('paymentsHistory');
        if (!paymentsHistory) return;

        // Mettre à jour les résumés
        document.getElementById('currentBalance').textContent = '2,350€';
        document.getElementById('pendingAmount').textContent = '1,250€';
        document.getElementById('monthlyPaid').textContent = '4,200€';

        const demoPayments = [
            {
                id: 'PAY-2025-001',
                date: '2025-01-25',
                amount: 1250.00,
                status: 'completed',
                method: 'Virement bancaire',
                reference: 'CMD-2025-001'
            },
            {
                id: 'PAY-2025-002',
                date: '2025-01-20',
                amount: 890.50,
                status: 'pending',
                method: 'Carte bancaire',
                reference: 'CMD-2025-002'
            }
        ];

        paymentsHistory.innerHTML = `
            <h3>Historique des Paiements</h3>
            ${demoPayments.map(payment => `
                <div class="payment-item">
                    <div class="payment-info">
                        <h4>${payment.id}</h4>
                        <p>${new Date(payment.date).toLocaleDateString('fr-FR')} - ${payment.method}</p>
                        <p>Référence: ${payment.reference}</p>
                    </div>
                    <div class="payment-amount ${payment.status}">
                        ${payment.amount.toLocaleString('fr-FR')}€
                    </div>
                </div>
            `).join('')}
        `;
    }

    loadSupportData() {
        const ticketsList = document.getElementById('ticketsList');
        if (!ticketsList) return;

        // Mettre à jour les statistiques
        document.getElementById('openTickets').textContent = '2';
        document.getElementById('inProgressTickets').textContent = '1';
        document.getElementById('resolvedTickets').textContent = '12';

        const demoTickets = [
            {
                id: 'TICK-001',
                title: 'Problème de connexion',
                status: 'open',
                priority: 'high',
                date: '2025-01-26',
                category: 'Technique'
            },
            {
                id: 'TICK-002',
                title: 'Question sur ma facture',
                status: 'in_progress',
                priority: 'medium',
                date: '2025-01-24',
                category: 'Facturation'
            }
        ];

        ticketsList.innerHTML = `
            <h3>Mes Tickets</h3>
            ${demoTickets.map(ticket => `
                <div class="ticket-item">
                    <div class="ticket-info">
                        <h4>${ticket.title}</h4>
                        <p>${ticket.id} - ${ticket.category}</p>
                        <p>${new Date(ticket.date).toLocaleDateString('fr-FR')}</p>
                    </div>
                    <div class="ticket-status">
                        <span class="status ${ticket.status}">${ticket.status === 'open' ? 'Ouvert' : 'En cours'}</span>
                        <span class="priority ${ticket.priority}">${ticket.priority === 'high' ? 'Haute' : 'Moyenne'}</span>
                    </div>
                </div>
            `).join('')}
        `;
    }

    loadProfileData() {
        if (!this.currentUser) return;

        document.getElementById('profileName').value = this.currentUser.name || '';
        document.getElementById('profileEmail').value = this.currentUser.email || '';
        document.getElementById('profilePhone').value = '+33 1 23 45 67 89';
        document.getElementById('profileCompany').value = 'Tool Consulting SARL';

        const addressesList = document.getElementById('addressesList');
        if (addressesList) {
            addressesList.innerHTML = `
                <div class="address-item">
                    <h4>Adresse de Facturation</h4>
                    <p>123 Rue de la Paix<br>75001 Paris<br>France</p>
                    <button class="btn-secondary">Modifier</button>
                </div>
                <div class="address-item">
                    <h4>Adresse de Livraison</h4>
                    <p>456 Avenue des Champs<br>75008 Paris<br>France</p>
                    <button class="btn-secondary">Modifier</button>
                </div>
            `;
        }
    }

    loadDashboardActivities() {
        const activityList = document.getElementById('activityList');
        if (!activityList) return;

        const demoActivities = [
            {
                icon: 'fas fa-shopping-cart',
                iconBg: '#667eea',
                title: 'Nouvelle commande créée',
                time: 'Il y a 2 heures'
            },
            {
                icon: 'fas fa-file-invoice',
                iconBg: '#f093fb',
                title: 'Devis DEV-2025-001 envoyé',
                time: 'Il y a 1 jour'
            },
            {
                icon: 'fas fa-credit-card',
                iconBg: '#4facfe',
                title: 'Paiement de 1,250€ reçu',
                time: 'Il y a 2 jours'
            }
        ];

        activityList.innerHTML = demoActivities.map(activity => `
            <div class="activity-item">
                <div class="activity-icon" style="background: ${activity.iconBg};">
                    <i class="${activity.icon}"></i>
                </div>
                <div class="activity-content">
                    <div class="activity-title">${activity.title}</div>
                    <div class="activity-time">${activity.time}</div>
                </div>
            </div>
        `).join('');
    }

    setupFilters() {
        // Filtres pour les commandes
        const orderStatusFilter = document.getElementById('orderStatusFilter');
        const orderDateFilter = document.getElementById('orderDateFilter');
        const orderSearchFilter = document.getElementById('orderSearchFilter');

        [orderStatusFilter, orderDateFilter, orderSearchFilter].forEach(filter => {
            if (filter) {
                filter.addEventListener('change', () => this.filterOrders());
                filter.addEventListener('input', () => this.filterOrders());
            }
        });

        // Filtres pour le catalogue
        const catalogSearch = document.getElementById('catalogSearch');
        const categoryFilter = document.getElementById('categoryFilter');
        const availabilityFilter = document.getElementById('availabilityFilter');

        [catalogSearch, categoryFilter, availabilityFilter].forEach(filter => {
            if (filter) {
                filter.addEventListener('change', () => this.filterCatalog());
                filter.addEventListener('input', () => this.filterCatalog());
            }
        });
    }

    async checkExistingAuth() {
        try {
            console.log('🔍 Vérification des sessions existantes...');
            
            // Vérifier le token en localStorage
            const token = localStorage.getItem('auth_token');
            const userData = localStorage.getItem('user_data');
            
            if (token && userData) {
                console.log('✅ Token trouvé en localStorage');
                
                // Vérifier la validité du token avec le backend
                const response = await fetch('/Portailclient/backend/api/auth/verify-token.php', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ' + token
                    }
                });
                
                if (response.ok) {
                    const result = await response.json();
                    if (result.success) {
                        this.currentUser = JSON.parse(userData);
                        console.log('✅ Session valide restaurée:', this.currentUser);
                        return true;
                    }
                }
                
                // Token invalide, nettoyer le localStorage
                localStorage.removeItem('auth_token');
                localStorage.removeItem('user_data');
                console.log('⚠️ Token invalide, nettoyage effectué');
            }
            
            return false;
        } catch (error) {
            console.error('❌ Erreur lors de la vérification de session:', error);
            return false;
        }
    }

    filterOrders() {
        // Logique de filtrage des commandes
        console.log('🔍 Filtrage des commandes...');
    }

    filterCatalog() {
        // Logique de filtrage du catalogue
        console.log('🔍 Filtrage du catalogue...');
    }

    // Initialize particle background
    initParticles() {
        const particlesContainer = document.getElementById('particles');
        if (!particlesContainer) return;

        // Clear existing particles
        particlesContainer.innerHTML = '';

        // Create floating particles
        for (let i = 0; i < 50; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            
            // Random size between 2-6px
            const size = Math.random() * 4 + 2;
            particle.style.width = size + 'px';
            particle.style.height = size + 'px';
            
            // Random position
            particle.style.left = Math.random() * 100 + '%';
            particle.style.top = Math.random() * 100 + '%';
            
            // Random animation delay
            particle.style.animationDelay = Math.random() * 6 + 's';
            particle.style.animationDuration = (Math.random() * 3 + 3) + 's';
            
            particlesContainer.appendChild(particle);
        }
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
