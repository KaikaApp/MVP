/**
 * Configuration PM2 pour le déploiement sur Hostinger VPS
 * PM2 est un gestionnaire de processus Node.js pour la production
 * 
 * Usage:
 *   pm2 start ecosystem.config.js --env production
 *   pm2 reload ecosystem.config.js --env production
 */

const path = require('path');

module.exports = {
  apps: [
    {
      name: 'kaika-app',
      
      // Script de démarrage standalone (NE JAMAIS utiliser npm start ou next start)
      // Chemin absolu vers le serveur standalone
      script: path.join(__dirname, '.next', 'standalone', 'server.js'),
      
      // Répertoire de travail (où se trouve le projet)
      cwd: __dirname,
      
      // Interpréteur explicite (Node.js directement, pas via npm)
      interpreter: 'node',
      
      // Variables d'environnement
      env: {
        NODE_ENV: 'development',
        PORT: 3000,
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
      
      // Nombre d'instances (utiliser 'max' pour utiliser tous les CPU)
      instances: 1,
      
      // Mode cluster pour plusieurs instances
      exec_mode: 'fork',
      
      // Redémarrage automatique
      autorestart: true,
      
      // Surveillance des changements (désactivé en production)
      watch: false,
      
      // Limite de mémoire avant redémarrage (ajuster selon votre VPS)
      max_memory_restart: '500M',
      
      // Logs
      error_file: path.join(__dirname, 'logs', 'error.log'),
      out_file: path.join(__dirname, 'logs', 'out.log'),
      log_file: path.join(__dirname, 'logs', 'combined.log'),
      time: true,
      
      // Variables d'environnement à charger depuis .env
      // PM2 charge automatiquement les variables depuis .env si présent dans le répertoire
      // Pour charger explicitement : installez dotenv et décommentez la ligne suivante
      // node_args: '-r dotenv/config',
      
      // Options supplémentaires
      merge_logs: true,
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    },
  ],
};



