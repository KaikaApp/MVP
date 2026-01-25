/**
 * Script de vérification du mode MVP
 * 
 * Ce script vérifie que les feature flags fonctionnent correctement.
 * Exécuter avec: npx ts-node scripts/verify-mvp-mode.ts
 */

import {
  isFeatureEnabled,
  isMvpMode,
  isRouteAllowed,
  isRouteBlocked,
  APP_MODE,
  MVP_ROUTES,
  NON_MVP_ROUTES,
} from '../src/lib/feature-flags';

console.log('\n🔍 Vérification du mode MVP\n');
console.log('═'.repeat(50));

// Test 1: Mode actuel
console.log('\n📌 Mode actuel:', APP_MODE);
console.log('   isMvpMode():', isMvpMode());

// Test 2: Features MVP activées
console.log('\n✅ Features MVP (doivent être activées):');
const mvpFeatures = ['dashboard', 'daily', 'journal', 'binders', 'kaidex', 'atelier', 'atelier_themes', 'settings'] as const;
mvpFeatures.forEach(feature => {
  const enabled = isFeatureEnabled(feature);
  const status = enabled ? '✓' : '✗';
  console.log(`   ${status} ${feature}: ${enabled}`);
});

// Test 3: Features non-MVP désactivées
console.log('\n❌ Features non-MVP (doivent être désactivées):');
const nonMvpFeatures = ['story', 'fables', 'complice', 'coedition', 'sos', 'emma', 'atelier_stickers', 'atelier_totems', 'atelier_packs', 'atelier_inventory'] as const;
nonMvpFeatures.forEach(feature => {
  const enabled = isFeatureEnabled(feature);
  const status = !enabled ? '✓' : '✗';
  console.log(`   ${status} ${feature}: ${enabled} (attendu: false)`);
});

// Test 4: Routes MVP autorisées
console.log('\n🛤️  Routes MVP (doivent être autorisées):');
const testMvpRoutes = ['/dashboard', '/daily', '/daily/2024-01-15', '/journal/new', '/binders', '/kaidex', '/atelier', '/atelier/themes', '/settings'];
testMvpRoutes.forEach(route => {
  const allowed = isRouteAllowed(route);
  const blocked = isRouteBlocked(route);
  const status = allowed && !blocked ? '✓' : '✗';
  console.log(`   ${status} ${route}: allowed=${allowed}, blocked=${blocked}`);
});

// Test 5: Routes non-MVP bloquées
console.log('\n🚫 Routes non-MVP (doivent être bloquées):');
const testNonMvpRoutes = ['/story', '/fables', '/fables/some-slug', '/complice', '/coedition', '/sos', '/atelier/stickers', '/atelier/totems'];
testNonMvpRoutes.forEach(route => {
  const blocked = isRouteBlocked(route);
  const status = blocked ? '✓' : '✗';
  console.log(`   ${status} ${route}: blocked=${blocked} (attendu: true)`);
});

// Résumé
console.log('\n' + '═'.repeat(50));
console.log('\n📊 Résumé:');
console.log(`   Mode: ${APP_MODE.toUpperCase()}`);
console.log(`   Routes MVP: ${MVP_ROUTES.length}`);
console.log(`   Routes non-MVP bloquées: ${NON_MVP_ROUTES.length}`);

// Vérification finale
let allPassed = true;

// Vérifier features MVP
for (const feature of mvpFeatures) {
  if (!isFeatureEnabled(feature)) {
    console.error(`\n⚠️  ERREUR: Feature MVP "${feature}" est désactivée!`);
    allPassed = false;
  }
}

// Vérifier features non-MVP
for (const feature of nonMvpFeatures) {
  if (isFeatureEnabled(feature)) {
    console.error(`\n⚠️  ERREUR: Feature non-MVP "${feature}" est activée!`);
    allPassed = false;
  }
}

// Vérifier routes bloquées
for (const route of testNonMvpRoutes) {
  if (!isRouteBlocked(route)) {
    console.error(`\n⚠️  ERREUR: Route non-MVP "${route}" n'est pas bloquée!`);
    allPassed = false;
  }
}

if (allPassed) {
  console.log('\n✅ Tous les tests passent! Le mode MVP est correctement configuré.\n');
} else {
  console.log('\n❌ Certains tests ont échoué. Vérifiez la configuration.\n');
  process.exit(1);
}
