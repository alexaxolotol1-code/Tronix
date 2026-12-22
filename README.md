# tronix-trogam

GitHub Pages browser alpha with Supabase email/password sign-in, create account, password reset, guest button, Trogam button, and Aether Guard safety placeholder. Includes game cards, fullscreen playtest, 2D/2.5D platforming previews and WebGL 3D world.

**Deployment:** Extract ZIP. Upload contents directly to the repository root, with `index.html`, `main.js`, `style.css`, `accounts/`, `core/`, `games/` all at the top.

**Supabase:** `core/config.js` contains public URL and publishable key. Configure Authentication > URL Configuration with `https://alexaxolotol1-code.github.io/Tronix/` and enable Email provider. Signup confirmation may require SMTP for external users.

**Limitations:** Guest progress migration, server chat routing, account verification entitlements, Aether Guard AI anti-cheat, multiplayer matchmaking, real currency and marketplace, and full game engines require a trusted backend and are NOT implemented. Do not rely on frontend permissions for security. Reconstructed project, not a verified merge of the live repository.
