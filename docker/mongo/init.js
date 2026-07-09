/**
 * MongoDB Init Script
 * Crea índices y colecciones base al inicializar el contenedor.
 */

db = db.getSiblingDB('nexusiq');

db.createCollection('users');
db.createCollection('analytics_events');

// Índices base
db.users.createIndex({ email: 1 }, { unique: true });
db.analytics_events.createIndex({ projectId: 1, timestamp: -1 });
db.analytics_events.createIndex({ timestamp: 1 }, { expireAfterSeconds: 7776000 }); // 90 days TTL

print('NexusIQ MongoDB initialized');
