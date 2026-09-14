import CryptoJS from 'crypto-js';

const password = 'act12@tee!12ae&vc';
const hash = CryptoJS.SHA256(password).toString(CryptoJS.enc.Hex);

console.log('Hashed Password:', hash);