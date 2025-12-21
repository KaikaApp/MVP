/**
 * Module de chiffrement AES-256-GCM pour Complice
 * 
 * Architecture de sécurité :
 * - Chaque utilisateur possède une clé AES unique
 * - La clé est chiffrée côté serveur avec une clé maître (COMPLICE_MASTER_KEY)
 * - Le déchiffrement se fait côté client après récupération de la clé
 * - Chaque entrée utilise un IV unique
 */

// Algorithme utilisé
const ALGORITHM = 'AES-GCM';
const KEY_LENGTH = 256;
const IV_LENGTH = 12; // 96 bits pour GCM

/**
 * Génère une nouvelle clé AES
 */
export async function generateEncryptionKey(): Promise<CryptoKey> {
  return await crypto.subtle.generateKey(
    {
      name: ALGORITHM,
      length: KEY_LENGTH,
    },
    true, // extractable
    ['encrypt', 'decrypt']
  );
}

/**
 * Exporte une clé en format raw (bytes)
 */
export async function exportKey(key: CryptoKey): Promise<ArrayBuffer> {
  return await crypto.subtle.exportKey('raw', key);
}

/**
 * Importe une clé depuis un format raw
 */
export async function importKey(keyData: ArrayBuffer): Promise<CryptoKey> {
  return await crypto.subtle.importKey(
    'raw',
    keyData,
    {
      name: ALGORITHM,
      length: KEY_LENGTH,
    },
    true,
    ['encrypt', 'decrypt']
  );
}

/**
 * Génère un IV aléatoire
 */
export function generateIV(): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(IV_LENGTH));
}

/**
 * Chiffre du texte avec AES-GCM
 */
export async function encryptContent(
  content: string,
  key: CryptoKey
): Promise<{ encrypted: string; iv: string }> {
  const iv = generateIV();
  const encoder = new TextEncoder();
  const data = encoder.encode(content);

  const encryptedBuffer = await crypto.subtle.encrypt(
    {
      name: ALGORITHM,
      iv: iv as BufferSource,
    },
    key,
    data
  );

  // Convertir en base64 pour stockage
  const encrypted = arrayBufferToBase64(encryptedBuffer);
  const ivBase64 = arrayBufferToBase64(iv.buffer as ArrayBuffer);

  return { encrypted, iv: ivBase64 };
}

/**
 * Déchiffre du contenu avec AES-GCM
 */
export async function decryptContent(
  encrypted: string,
  iv: string,
  key: CryptoKey
): Promise<string> {
  const encryptedBuffer = base64ToArrayBuffer(encrypted);
  const ivBuffer = base64ToArrayBuffer(iv);

  const decryptedBuffer = await crypto.subtle.decrypt(
    {
      name: ALGORITHM,
      iv: new Uint8Array(ivBuffer),
    },
    key,
    encryptedBuffer
  );

  const decoder = new TextDecoder();
  return decoder.decode(decryptedBuffer);
}

/**
 * Calcule un hash SHA-256 d'une clé (pour vérification)
 */
export async function hashKey(keyData: ArrayBuffer): Promise<string> {
  const hashBuffer = await crypto.subtle.digest('SHA-256', keyData);
  return arrayBufferToBase64(hashBuffer);
}

/**
 * Convertit un ArrayBuffer en base64
 */
export function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * Convertit du base64 en ArrayBuffer
 */
export function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

/**
 * Classe pour gérer le chiffrement côté client
 * Stocke la clé dans localStorage pour persistance entre sessions
 */
export class CompliceEncryption {
  private key: CryptoKey | null = null;
  private keyHash: string | null = null;
  private static STORAGE_KEY = 'complice_encryption_key';
  private initialized = false;

  /**
   * Initialise le chiffrement (charge ou génère une clé)
   */
  async initialize(): Promise<void> {
    if (this.initialized && this.key) return;

    try {
      // Essayer de charger une clé existante depuis localStorage
      if (typeof window !== 'undefined') {
        const storedKey = localStorage.getItem(CompliceEncryption.STORAGE_KEY);
        if (storedKey) {
          const { keyBase64, hash } = JSON.parse(storedKey);
          const loaded = await this.loadKey(keyBase64, hash);
          if (loaded) {
            this.initialized = true;
            return;
          }
        }
      }

      // Générer une nouvelle clé
      await this.initializeNewKey();
      this.initialized = true;
    } catch (error) {
      console.error('Failed to initialize encryption:', error);
      throw error;
    }
  }

  /**
   * Initialise avec une nouvelle clé (première utilisation)
   */
  async initializeNewKey(): Promise<{ encryptedKey: string; keyHash: string }> {
    this.key = await generateEncryptionKey();
    const keyData = await exportKey(this.key);
    this.keyHash = await hashKey(keyData);
    
    const keyBase64 = arrayBufferToBase64(keyData);
    
    // Sauvegarder dans localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem(
        CompliceEncryption.STORAGE_KEY,
        JSON.stringify({ keyBase64, hash: this.keyHash })
      );
    }
    
    return {
      encryptedKey: keyBase64,
      keyHash: this.keyHash,
    };
  }

  /**
   * Charge une clé existante
   */
  async loadKey(keyBase64: string, expectedHash: string): Promise<boolean> {
    try {
      const keyData = base64ToArrayBuffer(keyBase64);
      const hash = await hashKey(keyData);
      
      if (hash !== expectedHash) {
        console.error('Key hash mismatch');
        return false;
      }
      
      this.key = await importKey(keyData);
      this.keyHash = hash;
      return true;
    } catch (error) {
      console.error('Failed to load key:', error);
      return false;
    }
  }

  /**
   * Vérifie si une clé est chargée
   */
  isKeyLoaded(): boolean {
    return this.key !== null;
  }

  /**
   * Chiffre du contenu (initialise automatiquement si nécessaire)
   */
  async encrypt(content: string): Promise<{ encrypted: string; iv: string }> {
    if (!this.key) {
      await this.initialize();
    }
    if (!this.key) {
      throw new Error('Failed to initialize encryption key');
    }
    return await encryptContent(content, this.key);
  }

  /**
   * Déchiffre du contenu (initialise automatiquement si nécessaire)
   */
  async decrypt(encrypted: string, iv: string): Promise<string> {
    if (!this.key) {
      await this.initialize();
    }
    if (!this.key) {
      throw new Error('Failed to initialize encryption key');
    }
    return await decryptContent(encrypted, iv, this.key);
  }

  /**
   * Efface la clé de la mémoire et du stockage
   */
  clearKey(): void {
    this.key = null;
    this.keyHash = null;
    this.initialized = false;
    if (typeof window !== 'undefined') {
      localStorage.removeItem(CompliceEncryption.STORAGE_KEY);
    }
  }
}

// Instance singleton pour l'application
let encryptionInstance: CompliceEncryption | null = null;

export function getEncryptionInstance(): CompliceEncryption {
  if (!encryptionInstance) {
    encryptionInstance = new CompliceEncryption();
  }
  return encryptionInstance;
}

/**
 * Compte le nombre de mots dans un texte
 */
export function countWords(text: string): number {
  if (!text || !text.trim()) return 0;
  return text.trim().split(/\s+/).filter(word => word.length > 0).length;
}

/**
 * Génère un code duo aléatoire (6 caractères alphanumériques)
 */
export function generateDuoCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Sans I, O, 0, 1 pour éviter confusion
  let code = '';
  const randomValues = crypto.getRandomValues(new Uint8Array(6));
  for (let i = 0; i < 6; i++) {
    code += chars[randomValues[i] % chars.length];
  }
  return code;
}

/**
 * Valide un code duo
 */
export function isValidDuoCode(code: string): boolean {
  return /^[A-Z2-9]{6}$/.test(code.toUpperCase());
}

