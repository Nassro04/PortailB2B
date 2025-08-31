// Configuration Azure B2C pour le Portail Client
// Configuration basée sur les paramètres du backend PHP

const azureConfig = {
    auth: {
        clientId: "ecc6b8c7-6380-406c-bcd7-640b20933fde", // B2C_CLIENT_ID du backend
        authority: "https://toolconsultingb2c.b2clogin.com/toolconsultingb2c.onmicrosoft.com/B2C_1_signupsignin1",
        knownAuthorities: ["toolconsultingb2c.b2clogin.com"],
        redirectUri: window.location.origin + window.location.pathname,
        postLogoutRedirectUri: window.location.origin + window.location.pathname
    },
    cache: {
        cacheLocation: "sessionStorage",
        storeAuthStateInCookie: false
    },
    system: {
        loggerOptions: {
            loggerCallback: (level, message, containsPii) => {
                if (containsPii) {
                    return;
                }
                console.log(message);
            },
            logLevel: "Info"
        }
    }
};

// Exportez la configuration
window.AZURE_CONFIG = azureConfig;
