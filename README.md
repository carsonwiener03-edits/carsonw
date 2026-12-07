# Luxury Heat Map

Passcode-protected site. The map is encrypted in `map.bin` (AES-256-GCM, key derived from the passcode with PBKDF2);
`index.html` is the passcode screen that decrypts and opens it in the browser.

To rebuild after the map changes: `PASSCODE=... node tools/build.mjs <folder with index.html, geo.js, data.js> .`
