/**
 * Constantes du thème de la landing, sans "use client" : importables depuis
 * la page serveur (script anti-flash) comme depuis le hook client.
 */
export const THEME_STORAGE_KEY = "kaika-landing-theme";
export const THEME_ATTR = "data-landing-theme";
/** Id du conteneur `.m3` de la landing, qui porte l'attribut de thème. */
export const LANDING_ROOT_ID = "kaika-landing";

/**
 * Script bloquant, premier enfant du conteneur `.m3` : applique le choix mémorisé avant
 * le premier rendu, donc pas de flash de thème.
 */
export const themeInitScript = `(function(){try{var t=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY
)});var el=document.getElementById(${JSON.stringify(LANDING_ROOT_ID)});if(el&&(t==="light"||t==="dark"))el.setAttribute(${JSON.stringify(
  THEME_ATTR
)},t);}catch(e){}})();`;
