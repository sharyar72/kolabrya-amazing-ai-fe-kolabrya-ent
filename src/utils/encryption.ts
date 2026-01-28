import CryptoJS from 'crypto-js';

export const Encryption = (jsonRequest: any): string => {
    const jsonString = JSON.stringify(jsonRequest);
    const encryptedText = CryptoJS.AES.encrypt(jsonString, 'asd').toString();
    return encryptedText;
}

export const Decryption = (encryptedText: string): any => {
    const bytes = CryptoJS.AES.decrypt(encryptedText, 'asd');
    const originalText = bytes.toString(CryptoJS.enc.Utf8);
    try {
        const jsonText = JSON.parse(originalText);
        return jsonText;
    } catch (e) {
        console.error('Failed to parse decrypted text as JSON', e);
        return null;
    }
}
