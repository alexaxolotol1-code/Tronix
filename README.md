# tronix-trogam

GitHub Pages browser alpha with Supabase email/password sign-in, create account, password reset, guest button, Trogam button, and Aether Guard safety placeholder. Includes game cards, fullscreen playtest, 2D/2.5D platforming previews and WebGL 3D world.

**Deployment:** Extract ZIP. Upload contents directly to the repository root, with `index.html`, `main.js`, `style.css`, `accounts/`, `core/`, `games/` all at the top.

**Main menu and lobby:** The welcome screen offers login, signup, Tronix (sign-in required), and Trogam guest entry. The Trogam landing page is an interactive 3D room with a radio toggle, lamp control, stairs to an outdoor roof, and an upstairs computer/friends preview for signed-in accounts. Guest accounts can use the star button to open signup. Currency, invitations, and friend moderation remain previews until backed by trusted services.

**Tronix Dev:** Signed-in creators can edit HTML, CSS, and JavaScript in the starter studio, run the result in a sandboxed preview, and save a draft in the current browser. Guest access routes to sign-up. Drafts are local to the browser; cloud saving, shared editing, and publishing are not implemented.

**3D controls:** Open the game settings to choose the saved **Main WASD** or **Main Arrow** movement preset and adjust mouse sensitivity. Press Space to jump, drag to orbit the camera, use the mouse wheel to zoom, and press Ctrl to toggle pointer lock for mouse-look. The 3D engine supports gravity, platform landings, and solid collisions.

**Supabase:** `core/config.js` contains public URL and publishable key. Configure Authentication > URL Configuration with `https://alexaxolotol1-code.github.io/Tronix/` and enable Email provider. Signup confirmation may require SMTP for external users.

**Limitations:** Guest progress migration, server chat routing, account verification entitlements, Aether Guard AI anti-cheat, multiplayer matchmaking, real currency and marketplace, and full game engines require a trusted backend and are NOT implemented. Do not rely on frontend permissions for security. Reconstructed project, not a verified merge of the live repository.
