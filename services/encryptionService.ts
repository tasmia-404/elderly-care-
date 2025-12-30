import { ChatMessage } from "../types";

// --- Key Management ---

const KEY_STORAGE_PREFIX = 'e2ee_keys_';

/**
 * Converts a CryptoKey to a storable format (JWK).
 */
const exportKey = (key: CryptoKey): Promise<JsonWebKey> => {
    return window.crypto.subtle.exportKey('jwk', key);
};

/**
 * Imports a stored JWK back into a CryptoKey.
 */
const importKey = (jwk: JsonWebKey, type: 'public' | 'private'): Promise<CryptoKey> => {
    return window.crypto.subtle.importKey(
        'jwk',
        jwk,
        { name: 'RSA-OAEP', hash: 'SHA-256' },
        true,
        type === 'public' ? ['encrypt'] : ['decrypt']
    );
};

/**
 * Generates a new RSA-OAEP public/private key pair.
 */
export const generateKeyPair = async (): Promise<CryptoKeyPair> => {
    return await window.crypto.subtle.generateKey(
        {
            name: 'RSA-OAEP',
            modulusLength: 2048,
            publicExponent: new Uint8Array([1, 0, 1]),
            hash: 'SHA-256',
        },
        true,
        ['encrypt', 'decrypt']
    );
};

/**
 * Stores a key pair in localStorage.
 */
export const storeKeyPair = async (userId: string, keyPair: CryptoKeyPair): Promise<void> => {
    const publicKeyJwk = await exportKey(keyPair.publicKey);
    const privateKeyJwk = await exportKey(keyPair.privateKey);
    localStorage.setItem(`${KEY_STORAGE_PREFIX}${userId}_public`, JSON.stringify(publicKeyJwk));
    localStorage.setItem(`${KEY_STORAGE_PREFIX}${userId}_private`, JSON.stringify(privateKeyJwk));
};

/**
 * Loads a key pair from localStorage. Returns null if not found.
 */
export const loadKeyPair = async (userId: string): Promise<CryptoKeyPair | null> => {
    const publicKeyStr = localStorage.getItem(`${KEY_STORAGE_PREFIX}${userId}_public`);
    const privateKeyStr = localStorage.getItem(`${KEY_STORAGE_PREFIX}${userId}_private`);
    if (!publicKeyStr || !privateKeyStr) return null;

    const publicKeyJwk = JSON.parse(publicKeyStr);
    const privateKeyJwk = JSON.parse(privateKeyStr);

    const publicKey = await importKey(publicKeyJwk, 'public');
    const privateKey = await importKey(privateKeyJwk, 'private');

    return { publicKey, privateKey };
};


// --- Encryption/Decryption ---

/**
 * Encodes an ArrayBuffer into a Base64 string.
 */
function arrayBufferToBase64(buffer: ArrayBuffer) {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
}

/**
 * Decodes a Base64 string into an ArrayBuffer.
 */
function base64ToArrayBuffer(base64: string) {
    const binary_string = window.atob(base64);
    const len = binary_string.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binary_string.charCodeAt(i);
    }
    return bytes.buffer;
}

/**
 * Encrypts a plaintext string using a public key.
 * @returns Base64 encoded ciphertext.
 */
export const encryptMessage = async (plaintext: string, publicKey: CryptoKey): Promise<string> => {
    const encoded = new TextEncoder().encode(plaintext);
    const ciphertext = await window.crypto.subtle.encrypt(
        { name: 'RSA-OAEP' },
        publicKey,
        encoded
    );
    return arrayBufferToBase64(ciphertext);
};

/**
 * Decrypts a base64 ciphertext string using a private key.
 * @returns Plaintext string.
 */
export const decryptMessage = async (ciphertext: string, privateKey: CryptoKey): Promise<string> => {
    const buffer = base64ToArrayBuffer(ciphertext);
    const decrypted = await window.crypto.subtle.decrypt(
        { name: 'RSA-OAEP' },
        privateKey,
        buffer
    );
    return new TextDecoder().decode(decrypted);
};

/**
 * Encrypts a mock chat history for demonstration purposes.
 */
export const encryptMockChats = async (
    mockChats: Record<string, ChatMessage[]>,
    publicKeys: Record<string, CryptoKey>
): Promise<Record<string, ChatMessage[]>> => {
    const encryptedChats: Record<string, ChatMessage[]> = {};
    const patientId = 'p1'; // Tasmia's ID from mock data
    const doctorId = 'doc1'; // Dr. Carter's ID

    const patientPublicKey = publicKeys[patientId];
    const doctorPublicKey = publicKeys[doctorId];

    if (!patientPublicKey || !doctorPublicKey) {
        console.error("Missing keys for mock chat encryption");
        return {};
    }

    for (const chatId in mockChats) {
        if (!encryptedChats[chatId]) {
            encryptedChats[chatId] = [];
        }
        for (const message of mockChats[chatId]) {
            if (message.content.type === 'text') {
                const plaintext = message.content.value;
                const senderId = message.role === 'user' ? patientId : doctorId;

                const ciphertextForPatient = await encryptMessage(plaintext, patientPublicKey);
                const ciphertextForDoctor = await encryptMessage(plaintext, doctorPublicKey);

                encryptedChats[chatId].push({
                    ...message,
                    content: {
                        type: 'text',
                        value: '', // This field is deprecated
                        ciphertexts: {
                            [patientId]: ciphertextForPatient,
                            [doctorId]: ciphertextForDoctor
                        }
                    },
                    senderId
                });
            }
        }
    }
    return encryptedChats;
};