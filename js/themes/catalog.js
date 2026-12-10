// 124 Curated High-Contrast Themes — Lazy-Loaded on Demand (< 12 KB)
// Format: [id, name, category, bg, bgElev, surface, text, sub, accent, ok, error, isLight]

const RAW_THEMES = [
  // 1. Studio Dark & OLED (14)
  ['obsidian-amber', 'Obsidian Amber', 'Studio Dark', '#0c0e14', '#131722', '#191f2e', '#eef2ff', '#64748b', '#f59e0b', '#e2e8f0', '#f43f5e', 0],
  ['oled-pitch', 'OLED Pitch', 'Studio Dark', '#000000', '#0a0a0c', '#141418', '#f8fafc', '#52525b', '#38bdf8', '#e4e4e7', '#ef4444', 0],
  ['midnight-indigo', 'Midnight Indigo', 'Studio Dark', '#090b16', '#101428', '#171c36', '#e0e7ff', '#6366f1', '#22d3ee', '#c7d2fe', '#fb7185', 0],
  ['graphite-pro', 'Graphite Pro', 'Studio Dark', '#121316', '#1a1c21', '#23262d', '#f1f5f9', '#6b7280', '#10b981', '#e5e7eb', '#f87171', 0],
  ['slate-studio', 'Slate Studio', 'Studio Dark', '#0f172a', '#1e293b', '#273549', '#f8fafc', '#64748b', '#f472b6', '#e2e8f0', '#fb7185', 0],
  ['carbon-crimson', 'Carbon Crimson', 'Studio Dark', '#0d0d10', '#16161b', '#202028', '#f4f4f5', '#71717a', '#ef4444', '#e4e4e7', '#fbbf24', 0],
  ['stealth-cobalt', 'Stealth Cobalt', 'Studio Dark', '#070b14', '#0e1626', '#162138', '#eff6ff', '#607699', '#3b82f6', '#dbeafe', '#f43f5e', 0],
  ['abyss-teal', 'Abyss Teal', 'Studio Dark', '#061214', '#0c1f22', '#132d31', '#ecfeff', '#5e888d', '#14b8a6', '#ccfbf1', '#fb7185', 0],
  ['eclipse-violet', 'Eclipse Violet', 'Studio Dark', '#0d0914', '#161022', '#201832', '#f5f3ff', '#7c6f9f', '#a855f7', '#ede9fe', '#f43f5e', 0],
  ['onyx-mint', 'Onyx Mint', 'Studio Dark', '#0a0f0d', '#111a17', '#192622', '#ecfdf5', '#5f7e72', '#34d399', '#d1fae5', '#fb7185', 0],
  ['gunmetal-copper', 'Gunmetal Copper', 'Studio Dark', '#141518', '#1d1f24', '#282b32', '#f3f4f6', '#787b86', '#ea580c', '#e5e7eb', '#f43f5e', 0],
  ['deep-space', 'Deep Space', 'Studio Dark', '#05070e', '#0c1020', '#141a33', '#f0f9ff', '#5b6b94', '#818cf8', '#e0f2fe', '#fb7185', 0],
  ['smoke-cyan', 'Smoke Cyan', 'Studio Dark', '#131517', '#1c1f23', '#262a30', '#f1f5f9', '#6e7681', '#06b6d4', '#e2e8f0', '#f87171', 0],
  ['noir-silver', 'Noir Silver', 'Studio Dark', '#0b0b0c', '#151517', '#1f1f23', '#fafafa', '#737373', '#e5e5e5', '#d4d4d4', '#ef4444', 0],

  // 2. Light & Editorial Paper (12)
  ['swiss-paper', 'Swiss Paper', 'Light & Paper', '#f8fafc', '#ffffff', '#f1f5f9', '#0f172a', '#94a3b8', '#2563eb', '#1e293b', '#dc2626', 1],
  ['warm-parchment', 'Warm Parchment', 'Light & Paper', '#f7f3eb', '#fdfbf7', '#ede6d8', '#2c241b', '#9c8e7b', '#b45309', '#3f3427', '#dc2626', 1],
  ['editorial-ivory', 'Editorial Ivory', 'Light & Paper', '#faf9f5', '#ffffff', '#efede6', '#18181b', '#a1a1aa', '#0d9488', '#27272a', '#e11d48', 1],
  ['kyoto-washi', 'Kyoto Washi', 'Light & Paper', '#f5f2eb', '#fbf9f5', '#e9e3d5', '#1c1917', '#8c8375', '#be123c', '#292524', '#b91c1c', 1],
  ['nordic-snow', 'Nordic Snow', 'Light & Paper', '#eceff4', '#f8fafc', '#e5e9f0', '#2e3440', '#8190a7', '#5e81ac', '#3b4252', '#bf616a', 1],
  ['soft-porcelain', 'Soft Porcelain', 'Light & Paper', '#f4f6fb', '#ffffff', '#e6ebf5', '#1e293b', '#8896ab', '#6366f1', '#334155', '#e11d48', 1],
  ['mint-breeze', 'Mint Breeze', 'Light & Paper', '#effaf5', '#ffffff', '#dff4ea', '#064e3b', '#6ea895', '#059669', '#065f46', '#dc2626', 1],
  ['sand-linen', 'Sand Linen', 'Light & Paper', '#f2ece1', '#faf7f0', '#e5dccb', '#3b2f2f', '#9a8b7d', '#c2410c', '#4a3c3c', '#dc2626', 1],
  ['cloud-minimal', 'Cloud Minimal', 'Light & Paper', '#f3f4f6', '#ffffff', '#e5e7eb', '#111827', '#9ca3af', '#111827', '#374151', '#dc2626', 1],
  ['lavender-mist', 'Lavender Mist', 'Light & Paper', '#f5f3ff', '#ffffff', '#ebe5ff', '#2e1065', '#9080b8', '#7c3aed', '#3b0764', '#e11d48', 1],
  ['peach-milk', 'Peach Milk', 'Light & Paper', '#fff7f2', '#ffffff', '#fce9de', '#431407', '#b08674', '#ea580c', '#7c2d12', '#dc2626', 1],
  ['sunlit-sage', 'Sunlit Sage', 'Light & Paper', '#f2f5f0', '#fafcf8', '#e3eadf', '#1a2e1a', '#7c8f7c', '#4d7c0f', '#283e28', '#dc2626', 1],

  // 3. Coding & IDE Classics (14)
  ['dracula', 'Dracula', 'Coding IDE', '#282a36', '#21222c', '#343746', '#f8f8f2', '#6272a4', '#bd93f9', '#50fa7b', '#ff5555', 0],
  ['tokyo-night', 'Tokyo Night', 'Coding IDE', '#1a1b26', '#16161e', '#24283b', '#c0caf5', '#565f89', '#7aa2f7', '#9ece6a', '#f7768e', 0],
  ['nord-dark', 'Nord Frost', 'Coding IDE', '#2e3440', '#272c36', '#3b4252', '#eceff4', '#6b7891', '#88c0d0', '#a3be8c', '#bf616a', 0],
  ['catppuccin-mocha', 'Catppuccin Mocha', 'Coding IDE', '#1e1e2e', '#181825', '#313244', '#cdd6f4', '#6c7086', '#cba6f7', '#a6e3a1', '#f38ba8', 0],
  ['catppuccin-macchiato', 'Catppuccin Macchiato', 'Coding IDE', '#24273a', '#1e2030', '#363a4f', '#cad3f5', '#6e738d', '#f5bde6', '#a6da95', '#ed8796', 0],
  ['catppuccin-frappe', 'Catppuccin Frappe', 'Coding IDE', '#303446', '#292c3c', '#414559', '#c6d0f5', '#737994', '#ef9f76', '#a6d189', '#e78284', 0],
  ['catppuccin-latte', 'Catppuccin Latte', 'Coding IDE', '#eff1f5', '#e6e9ef', '#dce0e8', '#4c4f69', '#8c8fa1', '#8839ef', '#40a02b', '#d20f39', 1],
  ['gruvbox-dark', 'Gruvbox Dark', 'Coding IDE', '#282828', '#1d2021', '#3c3836', '#ebdbb2', '#7c6f64', '#fabd2f', '#b8bb26', '#fb4934', 0],
  ['gruvbox-light', 'Gruvbox Light', 'Coding IDE', '#fbf1c7', '#f2e5bc', '#ebdbb2', '#3c3836', '#928374', '#d65d0e', '#79740e', '#cc241d', 1],
  ['one-dark-pro', 'One Dark Pro', 'Coding IDE', '#282c34', '#21252b', '#2c313c', '#abb2bf', '#5c6370', '#61afef', '#98c379', '#e06c75', 0],
  ['monokai-pro', 'Monokai Pro', 'Coding IDE', '#2d2a2e', '#221f22', '#403e41', '#fcfcfa', '#727072', '#ffd866', '#a9dc76', '#ff6188', 0],
  ['solarized-dark', 'Solarized Dark', 'Coding IDE', '#002b36', '#00212b', '#073642', '#eee8d5', '#586e75', '#2aa198', '#859900', '#dc322f', 0],
  ['rose-pine', 'Rosé Pine', 'Coding IDE', '#191724', '#1f1d2e', '#26233a', '#e0def4', '#6e6a86', '#ebbcba', '#9ccfd8', '#eb6f92', 0],
  ['ayu-mirage', 'Ayu Mirage', 'Coding IDE', '#1f2430', '#171b24', '#272e3d', '#cbccc6', '#5c6773', '#ffcc66', '#bae67e', '#ff3333', 0],

  // 4. Neon & Cyberpunk (12)
  ['cyber-2077', 'Cyber 2077', 'Neon & Cyber', '#0b0a10', '#14121f', '#1e1b2e', '#fdfbf7', '#6c648b', '#fcee09', '#00f0ff', '#ff003c', 0],
  ['synthwave-84', 'Synthwave 84', 'Neon & Cyber', '#1a1029', '#120a1f', '#26173d', '#fff0f6', '#7b5fa3', '#ff2a85', '#72f1b8', '#fe4450', 0],
  ['neon-tokyo', 'Neon Tokyo', 'Neon & Cyber', '#090912', '#101122', '#1a1c36', '#f0f9ff', '#5b618a', '#00f5d4', '#a7f3d0', '#ff3b7f', 0],
  ['laser-magenta', 'Laser Magenta', 'Neon & Cyber', '#100714', '#1a0c21', '#271233', '#fdf4ff', '#875c9e', '#e879f9', '#67e8f9', '#fb7185', 0],
  ['hyper-cyan', 'Hyper Cyan', 'Neon & Cyber', '#040d14', '#081824', '#0e2638', '#e0f2fe', '#4b7a96', '#00e5ff', '#5eead4', '#ff477e', 0],
  ['acid-lime', 'Acid Lime', 'Neon & Cyber', '#0b0e08', '#13180d', '#1c2414', '#f7fee7', '#65784f', '#a3e635', '#bef264', '#f43f5e', 0],
  ['plasma-orange', 'Plasma Orange', 'Neon & Cyber', '#120a07', '#1d100b', '#2b1810', '#fff7ed', '#8c6250', '#ff6b00', '#fdba74', '#ef4444', 0],
  ['vapor-grid', 'Vapor Grid', 'Neon & Cyber', '#120f24', '#1a1533', '#241d45', '#f8fafc', '#7468a6', '#ff71ce', '#01cdfe', '#ff4d6d', 0],
  ['bioluminescent', 'Bioluminescent', 'Neon & Cyber', '#030b12', '#061521', '#0b2236', '#ecfeff', '#456f85', '#22d3ee', '#34d399', '#f43f5e', 0],
  ['ultraviolet', 'Ultraviolet', 'Neon & Cyber', '#0c0618', '#150b29', '#20113d', '#f5f3ff', '#6e529e', '#c084fc', '#60a5fa', '#fb7185', 0],
  ['arcade-pulse', 'Arcade Pulse', 'Neon & Cyber', '#0d0d16', '#161626', '#212138', '#ffffff', '#6d6d96', '#ffbe0b', '#3a86ff', '#ff006e', 0],
  ['holo-prism', 'Holo Prism', 'Neon & Cyber', '#090e14', '#101822', '#192533', '#f8fafc', '#5e738b', '#38bdf8', '#a7f3d0', '#fb7185', 0],

  // 5. Luxury & Monochrome (12)
  ['champagne-noir', 'Champagne Noir', 'Luxury', '#0e0c0a', '#171411', '#221d18', '#f5efe6', '#7d7061', '#d4af37', '#e6dcc8', '#e11d48', 0],
  ['obsidian-gold', 'Obsidian Gold', 'Luxury', '#09090b', '#121216', '#1b1b21', '#fafaf9', '#71717a', '#eab308', '#f5f5f4', '#ef4444', 0],
  ['velvet-bordeaux', 'Velvet Bordeaux', 'Luxury', '#14080c', '#200c13', '#2e121c', '#fff1f2', '#8a5a68', '#f43f5e', '#ffe4e6', '#fbbf24', 0],
  ['royal-emerald', 'Royal Emerald', 'Luxury', '#06120e', '#0b1e18', '#122e25', '#ecfdf5', '#588273', '#10b981', '#d1fae5', '#fb7185', 0],
  ['imperial-sapphire', 'Imperial Sapphire', 'Luxury', '#070c1a', '#0d162e', '#152245', '#eff6ff', '#5c72a6', '#60a5fa', '#dbeafe', '#f43f5e', 0],
  ['titanium-matte', 'Titanium Matte', 'Luxury', '#16181c', '#1f2228', '#2a2e36', '#f3f4f6', '#767d8a', '#cbd5e1', '#e2e8f0', '#f87171', 0],
  ['rose-gold-silk', 'Rose Gold Silk', 'Luxury', '#171113', '#22191c', '#2e2226', '#fdf2f4', '#8e7179', '#e5a9a9', '#f8dce0', '#fb7185', 0],
  ['ivory-gold', 'Ivory Gold', 'Luxury', '#faf6ef', '#ffffff', '#efe7d8', '#1f1a14', '#9c8f7a', '#b8860b', '#332b22', '#b91c1c', 1],
  ['pearl-onyx', 'Pearl Onyx', 'Luxury', '#f4f4f5', '#ffffff', '#e4e4e7', '#09090b', '#878792', '#18181b', '#27272a', '#dc2626', 1],
  ['mahogany-brass', 'Mahogany Brass', 'Luxury', '#170d0a', '#241510', '#331e17', '#faf0eb', '#8c695c', '#d97706', '#f3dfd6', '#ef4444', 0],
  ['platinum-ink', 'Platinum Ink', 'Luxury', '#101214', '#181b1f', '#22262c', '#f8fafc', '#6e7681', '#94a3b8', '#e2e8f0', '#f43f5e', 0],
  ['diamond-frost', 'Diamond Frost', 'Luxury', '#edf2f7', '#ffffff', '#e2e8f0', '#1a202c', '#718096', '#0284c7', '#2d3748', '#e53e3e', 1],

  // 6. Pastel & Cozy (12)
  ['sakura-blossom', 'Sakura Blossom', 'Pastel & Cozy', '#1d141a', '#291c25', '#362530', '#fce7f3', '#9d768d', '#f9a8d4', '#fbcfe8', '#fb7185', 0],
  ['sakura-day', 'Sakura Day', 'Pastel & Cozy', '#fff5f8', '#ffffff', '#fde6ee', '#4a1d2f', '#b87d93', '#ec4899', '#6b2944', '#e11d48', 1],
  ['matcha-latte', 'Matcha Latte', 'Pastel & Cozy', '#f2f6ee', '#ffffff', '#e3ecdb', '#21331b', '#7b9470', '#65a30d', '#344e2a', '#dc2626', 1],
  ['taro-milk', 'Taro Milk', 'Pastel & Cozy', '#1a1626', '#241e33', '#302845', '#f3e8ff', '#8b7ca8', '#c084fc', '#e9d5ff', '#fb7185', 0],
  ['peach-sorbet', 'Peach Sorbet', 'Pastel & Cozy', '#211514', '#2e1d1b', '#3d2724', '#ffedd5', '#9e7972', '#fdba74', '#fed7aa', '#f87171', 0],
  ['sky-macaron', 'Sky Macaron', 'Pastel & Cozy', '#f0f9ff', '#ffffff', '#e0f2fe', '#0c4a6e', '#6da1bf', '#0ea5e9', '#0369a1', '#e11d48', 1],
  ['butter-cream', 'Butter Cream', 'Pastel & Cozy', '#fefce8', '#ffffff', '#fef9c3', '#422006', '#a8965c', '#ca8a04', '#713f12', '#dc2626', 1],
  ['lilac-dream', 'Lilac Dream', 'Pastel & Cozy', '#161321', '#1f1b2e', '#2a243d', '#ede9fe', '#7e739e', '#a78bfa', '#ddd6fe', '#fb7185', 0],
  ['honeydew', 'Honeydew', 'Pastel & Cozy', '#111c17', '#182821', '#21362c', '#dcfce7', '#678f7a', '#86efac', '#bbf7d0', '#fb7185', 0],
  ['strawberry-milk', 'Strawberry Milk', 'Pastel & Cozy', '#fff0f3', '#ffffff', '#ffe0e6', '#590d22', '#b56e7f', '#ff4d6d', '#800f2f', '#c9184a', 1],
  ['blueberry-yogurt', 'Blueberry Yogurt', 'Pastel & Cozy', '#131726', '#1b2036', '#242b47', '#dbeafe', '#6c7ba8', '#93c5fd', '#bfdbfe', '#fb7185', 0],
  ['coral-cloud', 'Coral Cloud', 'Pastel & Cozy', '#1f1416', '#2b1b1e', '#382428', '#ffe4e6', '#9e737a', '#fb7185', '#fecdd3', '#ef4444', 0],

  // 7. Nature & Earth (12)
  ['forest-moss', 'Forest Moss', 'Nature & Earth', '#0d1610', '#142219', '#1c2f23', '#ecfdf5', '#5f7d69', '#4ade80', '#bbf7d0', '#f87171', 0],
  ['alpine-pine', 'Alpine Pine', 'Nature & Earth', '#0b1414', '#122020', '#1a2e2e', '#e6fffa', '#5c7f7f', '#2dd4bf', '#ccfbf1', '#fb7185', 0],
  ['desert-dune', 'Desert Dune', 'Nature & Earth', '#1c1510', '#291f18', '#382a20', '#fef3c7', '#967c66', '#f59e0b', '#fde68a', '#ef4444', 0],
  ['terracotta', 'Terracotta', 'Nature & Earth', '#1d110e', '#2b1915', '#3b221c', '#ffedd5', '#9c7166', '#f97316', '#fed7aa', '#ef4444', 0],
  ['ocean-trench', 'Ocean Trench', 'Nature & Earth', '#06111c', '#0b1c2e', '#112942', '#e0f2fe', '#527799', '#38bdf8', '#bae6fd', '#fb7185', 0],
  ['autumn-maple', 'Autumn Maple', 'Nature & Earth', '#180e0a', '#24150f', '#331d15', '#fff7ed', '#946b5c', '#ea580c', '#fed7aa', '#ef4444', 0],
  ['arctic-glacier', 'Arctic Glacier', 'Nature & Earth', '#e8f4f8', '#f5fbfd', '#d8ebf2', '#0f2936', '#698fa1', '#0284c7', '#164e63', '#dc2626', 1],
  ['volcanic-ash', 'Volcanic Ash', 'Nature & Earth', '#141313', '#1e1c1c', '#292626', '#f5f5f4', '#78716c', '#f97316', '#e7e5e4', '#ef4444', 0],
  ['bamboo-grove', 'Bamboo Grove', 'Nature & Earth', '#11170e', '#1a2415', '#24331d', '#f0fdf4', '#6b855e', '#84cc16', '#d9f99d', '#f87171', 0],
  ['lagoon-reef', 'Lagoon Reef', 'Nature & Earth', '#071a1c', '#0c282b', '#12383d', '#cffafe', '#538a8f', '#06b6d4', '#a5f3fc', '#fb7185', 0],
  ['canyon-clay', 'Canyon Clay', 'Nature & Earth', '#f7efe8', '#fffaf5', '#ebd9ca', '#3d2217', '#9e7765', '#c2410c', '#5c3322', '#dc2626', 1],
  ['night-rain', 'Night Rain', 'Nature & Earth', '#0d131a', '#151e29', '#1e2b3b', '#e2e8f0', '#647991', '#60a5fa', '#cbd5e1', '#f87171', 0],

  // 8. Retro & Terminal (12)
  ['matrix-green', 'Matrix Phosphor', 'Retro & Terminal', '#040a05', '#08140a', '#0d2111', '#4ade80', '#1f6e3a', '#22c55e', '#86efac', '#ef4444', 0],
  ['amber-crt', 'Amber CRT', 'Retro & Terminal', '#0d0902', '#171004', '#241906', '#fbbf24', '#855a12', '#f59e0b', '#fde68a', '#ef4444', 0],
  ['ibm-3270', 'IBM Terminal', 'Retro & Terminal', '#050c08', '#0a170f', '#102418', '#34d399', '#257052', '#10b981', '#a7f3d0', '#f43f5e', 0],
  ['commodore-64', 'Commodore 64', 'Retro & Terminal', '#1f1b52', '#29246b', '#352f87', '#9e97ff', '#655ec2', '#70a4b2', '#b8b2ff', '#ff7777', 0],
  ['dos-pascal', 'Turbo Pascal', 'Retro & Terminal', '#000080', '#00009c', '#0000b8', '#ffff55', '#55ffff', '#ffffff', '#55ff55', '#ff5555', 0],
  ['gameboy-pocket', 'Gameboy DMG', 'Retro & Terminal', '#cadc9f', '#d7e6b2', '#b6ca87', '#0f380f', '#4e7337', '#306230', '#0f380f', '#8b1e1e', 1],
  ['apple-ii', 'Apple IIc', 'Retro & Terminal', '#080e08', '#0f1c0f', '#172b17', '#66ff66', '#2a752a', '#66ff66', '#99ff99', '#ff5555', 0],
  ['tty-monochrome', 'TTY Paper', 'Retro & Terminal', '#141414', '#1c1c1c', '#262626', '#d4d4d4', '#666666', '#ffffff', '#e5e5e5', '#f87171', 0],
  ['famicom-retro', 'Famicom 85', 'Retro & Terminal', '#f7f1e3', '#ffffff', '#e8dec8', '#2c1810', '#8f796a', '#b33939', '#4a2c20', '#cd6133', 1],
  ['zx-spectrum', 'ZX Spectrum', 'Retro & Terminal', '#080808', '#141414', '#222222', '#eeeeee', '#777777', '#00ffff', '#00ff00', '#ff0000', 0],
  ['vt100-cyan', 'VT100 Cyan', 'Retro & Terminal', '#061014', '#0b1b22', '#122a35', '#67e8f9', '#2b6c7a', '#22d3ee', '#a5f3fc', '#fb7185', 0],
  ['typewriter-ink', 'Typewriter 1962', 'Retro & Terminal', '#ece6d8', '#f5f0e6', '#ded6c3', '#1f1d1a', '#877f72', '#991b1b', '#2e2b27', '#dc2626', 1],

  // 9. Coffee & Warmth (12)
  ['espresso-crema', 'Espresso Crema', 'Coffee & Warm', '#120d0a', '#1c1410', '#291d17', '#f5ebe0', '#856b59', '#d4a373', '#faedcd', '#ef4444', 0],
  ['cappuccino', 'Cappuccino', 'Coffee & Warm', '#f5ebe0', '#fdf8f2', '#e6d5c3', '#3d2b1f', '#9c806c', '#a47148', '#5c402e', '#dc2626', 1],
  ['mocha-roast', 'Mocha Roast', 'Coffee & Warm', '#171210', '#221a17', '#302521', '#ede0d4', '#856d63', '#e6ccb2', '#ddb892', '#f87171', 0],
  ['caramel-macchiato', 'Caramel Macchiato', 'Coffee & Warm', '#1a120b', '#261a10', '#362517', '#fff3e0', '#967252', '#f59e0b', '#fde68a', '#ef4444', 0],
  ['cinnamon-roll', 'Cinnamon Roll', 'Coffee & Warm', '#faf0e6', '#ffffff', '#eedcc9', '#4a2c1d', '#a37e6b', '#b45309', '#6b422e', '#dc2626', 1],
  ['roasted-hazel', 'Roasted Hazel', 'Coffee & Warm', '#161311', '#211c19', '#2e2723', '#f2e8cf', '#82756a', '#d97706', '#e9edc9', '#ef4444', 0],
  ['chai-spice', 'Chai Spice', 'Coffee & Warm', '#1c1512', '#291f1a', '#382a23', '#fef3c7', '#997a68', '#fb923c', '#fde68a', '#f87171', 0],
  ['vanilla-bean', 'Vanilla Bean', 'Coffee & Warm', '#f8f4ec', '#ffffff', '#ebe3d3', '#29221a', '#948674', '#a16207', '#42372a', '#dc2626', 1],
  ['dark-cocoa', 'Dark Cocoa', 'Coffee & Warm', '#110c0b', '#1c1311', '#291c19', '#f5e6e8', '#7d635e', '#f4a261', '#e9c46a', '#e76f51', 0],
  ['amber-honey', 'Amber Honey', 'Coffee & Warm', '#18130a', '#241c0f', '#332715', '#fef9c3', '#948155', '#fbbf24', '#fef08a', '#ef4444', 0],
  ['oat-milk', 'Oat Milk', 'Coffee & Warm', '#f3efe6', '#fcfaf5', '#e5dfd1', '#2b2823', '#8f887b', '#78716c', '#44403c', '#dc2626', 1],
  ['tiramisu', 'Tiramisu', 'Coffee & Warm', '#1a1412', '#261d1a', '#362925', '#f5ebe0', '#8c7268', '#e7bc91', '#f3d5b5', '#fb7185', 0],

  // 10. Aurora & Jewel Tones (12)
  ['aurora-borealis', 'Aurora Borealis', 'Aurora & Jewel', '#071117', '#0c1c26', '#122a38', '#ecfdf5', '#527f8c', '#34d399', '#a7f3d0', '#fb7185', 0],
  ['amethyst-dusk', 'Amethyst Dusk', 'Aurora & Jewel', '#140c1f', '#1f1230', '#2b1942', '#f5f3ff', '#7d62a3', '#d946ef', '#e9d5ff', '#fb7185', 0],
  ['ruby-ember', 'Ruby Ember', 'Aurora & Jewel', '#17090d', '#240e14', '#33141d', '#fff1f2', '#945b68', '#fb7185', '#fecdd3', '#fbbf24', 0],
  ['jade-dynasty', 'Jade Dynasty', 'Aurora & Jewel', '#081512', '#0e241e', '#15362d', '#ecfdf5', '#558577', '#2dd4bf', '#99f6e4', '#fb7185', 0],
  ['cobalt-horizon', 'Cobalt Horizon', 'Aurora & Jewel', '#081021', '#0f1c38', '#172b54', '#eff6ff', '#5d77ad', '#38bdf8', '#bae6fd', '#fb7185', 0],
  ['sunset-boulevard', 'Sunset Boulevard', 'Aurora & Jewel', '#1a0f18', '#261624', '#361f33', '#fff7ed', '#966b85', '#fb923c', '#fed7aa', '#f43f5e', 0],
  ['celestial-teal', 'Celestial Teal', 'Aurora & Jewel', '#071418', '#0d2229', '#14333d', '#f0fdfa', '#547f8c', '#22d3ee', '#ccfbf1', '#fb7185', 0],
  ['garnet-velvet', 'Garnet Velvet', 'Aurora & Jewel', '#160a0d', '#210f14', '#2e151c', '#ffe4e6', '#8c5d67', '#e11d48', '#fecdd3', '#fbbf24', 0],
  ['topaz-flare', 'Topaz Flare', 'Aurora & Jewel', '#141008', '#211a0d', '#302613', '#fefce8', '#8f7d54', '#eab308', '#fef08a', '#ef4444', 0],
  ['opal-mist', 'Opal Mist', 'Aurora & Jewel', '#eef5f7', '#ffffff', '#dce9ed', '#163038', '#74949e', '#0d9488', '#115e59', '#e11d48', 1],
  ['nebula-drift', 'Nebula Drift', 'Aurora & Jewel', '#0b0917', '#131029', '#1d183d', '#f0f9ff', '#6d649e', '#f472b6', '#c7d2fe', '#fb7185', 0],
  ['prism-quartz', 'Prism Quartz', 'Aurora & Jewel', '#111018', '#191824', '#242233', '#fafafa', '#787494', '#38bdf8', '#e4e4e7', '#fb7185', 0],

  // 11. Nusantara & Budaya Indonesia (10 — PRD Bagian 7.2)
  ['batik-parang', 'Batik Parang Sogan', 'Nusantara', '#18110c', '#241a12', '#332419', '#fdf5e6', '#9e846c', '#e09f3e', '#f3e5ab', '#ef4444', 0],
  ['songket-emas', 'Songket Palembang', 'Nusantara', '#1c0a0e', '#291016', '#38161f', '#fff8eb', '#a6767e', '#f59e0b', '#fde68a', '#fb7185', 0],
  ['wayang-kulit', 'Wayang Purwa', 'Nusantara', '#14100c', '#1f1913', '#2c231b', '#f7efe1', '#8c7d6b', '#d97706', '#e7d8c1', '#ef4444', 0],
  ['bromo-senja', 'Bromo Tengger Senja', 'Nusantara', '#0f0e17', '#181624', '#232036', '#fff1e6', '#7c7699', '#fb923c', '#fed7aa', '#f43f5e', 0],
  ['raja-ampat', 'Raja Ampat Karst', 'Nusantara', '#04181c', '#08262c', '#0e363e', '#ecfeff', '#528e99', '#06b6d4', '#a5f3fc', '#fb7185', 0],
  ['borobudur-fajar', 'Borobudur Fajar', 'Nusantara', '#131418', '#1c1e24', '#272a33', '#f5f5f4', '#7d8290', '#f59e0b', '#e7e5e4', '#f87171', 0],
  ['sawah-ubud', 'Terasering Ubud', 'Nusantara', '#0c170f', '#132418', '#1c3323', '#f0fdf4', '#63876e', '#4ade80', '#bbf7d0', '#fb7185', 0],
  ['tenun-sumba', 'Tenun Ikat Sumba', 'Nusantara', '#f6efe6', '#fffaf3', '#e8dac8', '#2c1d14', '#8f7563', '#b45309', '#422c1e', '#dc2626', 1],
  ['danau-toba', 'Kaldera Toba', 'Nusantara', '#071320', '#0d1e33', '#142c47', '#eff6ff', '#5d7ca3', '#38bdf8', '#dbeafe', '#fb7185', 0],
  ['kopi-gayo', 'Gayo Arabika', 'Nusantara', '#120e0b', '#1c1611', '#281f18', '#f5ebe0', '#877262', '#c08552', '#ede0d4', '#ef4444', 0],

  // 12. Aksesibilitas & Musiman (6 — PRD Bagian 7.2 & WCAG AAA)
  ['hc-dark-aaa', 'High Contrast Dark AAA', 'Aksesibilitas & Musiman', '#000000', '#0a0a0a', '#171717', '#ffffff', '#a3a3a3', '#ffff00', '#00ff88', '#ff4444', 0],
  ['hc-light-aaa', 'High Contrast Light AAA', 'Aksesibilitas & Musiman', '#ffffff', '#f8fafc', '#e2e8f0', '#000000', '#475569', '#0038a8', '#000000', '#b91c1c', 1],
  ['colorblind-safe', 'Ramah Buta Warna (Okabe)', 'Aksesibilitas & Musiman', '#0b1017', '#121a26', '#1b2638', '#f8fafc', '#7c8ea6', '#56b4e9', '#f0e442', '#d55e00', 0],
  ['merah-putih-17', 'Dirgahayu 17 Agustus', 'Aksesibilitas & Musiman', '#fcfcfc', '#ffffff', '#f1f5f9', '#1e293b', '#64748b', '#dc2626', '#0f172a', '#991b1b', 1],
  ['ramadan-mubarak', 'Lentera Ramadan', 'Aksesibilitas & Musiman', '#071410', '#0d221b', '#143329', '#fefce8', '#5e8c7c', '#fbbf24', '#fde68a', '#fb7185', 0],
  ['tahun-baru-fest', 'Kembang Api Tahun Baru', 'Aksesibilitas & Musiman', '#090814', '#121026', '#1c1838', '#f8fafc', '#6e689e', '#f59e0b', '#38bdf8', '#fb7185', 0]
];

export const THEME_CATEGORIES = [
  'Semua',
  'Nusantara',
  'Studio Dark',
  'Light & Paper',
  'Coding IDE',
  'Neon & Cyber',
  'Luxury',
  'Pastel & Cozy',
  'Nature & Earth',
  'Retro & Terminal',
  'Coffee & Warm',
  'Aurora & Jewel',
  'Aksesibilitas & Musiman',
  'Kustom Saya'
];

export function hydrateTheme(row) {
  const [id, name, cat, bg, bgElev, surface, text, sub, accent, ok, error, isLight] = row;
  const accentText = isLight ? '#ffffff' : (isColorBright(accent) ? '#0b0d12' : '#ffffff');
  return {
    id,
    name,
    category: cat,
    isLight: !!isLight,
    vars: {
      '--bg': bg,
      '--bg-elev': bgElev,
      '--surface': surface,
      '--surface-hover': adjustHex(surface, isLight ? -10 : 12),
      '--text': text,
      '--sub': sub,
      '--caret': accent,
      '--accent': accent,
      '--accent-text': accentText,
      '--ok': ok,
      '--error': error,
      '--error-extra': adjustHex(error, -25),
      '--border': isLight ? 'rgba(15, 23, 42, 0.11)' : 'rgba(255, 255, 255, 0.085)'
    }
  };
}

function isColorBright(hex) {
  const c = hex.replace('#', '');
  const r = parseInt(c.slice(0, 2), 16);
  const g = parseInt(c.slice(2, 4), 16);
  const b = parseInt(c.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 145;
}

function adjustHex(hex, delta) {
  const c = hex.replace('#', '');
  if (c.length !== 6) return hex;
  const clamp = (n) => Math.max(0, Math.min(255, n));
  const r = clamp(parseInt(c.slice(0, 2), 16) + delta).toString(16).padStart(2, '0');
  const g = clamp(parseInt(c.slice(2, 4), 16) + delta).toString(16).padStart(2, '0');
  const b = clamp(parseInt(c.slice(4, 6), 16) + delta).toString(16).padStart(2, '0');
  return `#${r}${g}${b}`;
}

let cachedCatalog = null;
export function getAllThemes() {
  if (!cachedCatalog) cachedCatalog = RAW_THEMES.map(hydrateTheme);
  return cachedCatalog;
}

export function findThemeById(id, customThemes = []) {
  const custom = customThemes.find((t) => t.id === id);
  if (custom) return custom;
  const row = RAW_THEMES.find((r) => r[0] === id) || RAW_THEMES[0];
  return hydrateTheme(row);
}

// WCAG 2.1 Relative Luminance & Contrast Ratio (PRD T-009 & Bagian 8)
function hexToLuminance(hex) {
  const c = String(hex || '#000000').replace('#', '');
  if (c.length !== 6) return 0;
  const chan = (i) => {
    const s = parseInt(c.slice(i, i + 2), 16) / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * chan(0) + 0.7152 * chan(2) + 0.0722 * chan(4);
}

export function getContrastRatio(hexA, hexB) {
  const l1 = hexToLuminance(hexA);
  const l2 = hexToLuminance(hexB);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return Number(((bright + 0.05) / (dark + 0.05)).toFixed(2));
}

// Standard KetikKilat .kktema Schema Converter (PRD Bagian 7.3 & T-008)
export function toKkTemaObject(themeObj, prefs = {}) {
  const v = themeObj.vars || {};
  return {
    format: 'kktema',
    id: themeObj.id || 'custom-theme',
    name: themeObj.name || 'Tema Kustom',
    category: themeObj.category || 'Kustom Saya',
    version: 1,
    mode: themeObj.isLight ? 'light' : 'dark',
    colors: {
      background: v['--bg'] || '#0c0e14',
      bgElev: v['--bg-elev'] || '#131722',
      surface: v['--surface'] || '#191f2e',
      text: v['--sub'] || '#64748b',
      textUi: v['--text'] || '#eef2ff',
      textTyped: v['--ok'] || '#e2e8f0',
      textError: v['--error'] || '#f43f5e',
      caret: v['--caret'] || v['--accent'] || '#f59e0b',
      accent: v['--accent'] || '#f59e0b'
    },
    typography: {
      fontFamily: prefs.fontType === 'sans' ? 'Inter' : prefs.fontType === 'serif' ? 'Georgia' : 'JetBrains Mono',
      fontSize: prefs.fontSize || 27,
      lineHeight: 1.7,
      letterSpacing: 0.2
    },
    background: {
      type: prefs.bgPattern || 'aurora',
      blur: prefs.bgBlur ?? 0,
      dim: prefs.bgDim ?? 0.55
    },
    caretStyle: prefs.caretStyle || 'line',
    sound: prefs.soundProfile || 'thock'
  };
}

export function fromKkTemaObject(parsed) {
  if (parsed && parsed.vars && parsed.vars['--bg']) {
    return {
      ...parsed,
      id: 'custom-' + Date.now().toString(36),
      category: 'Kustom Saya',
      isCustom: true
    };
  }
  if (parsed && parsed.colors && parsed.colors.background) {
    const c = parsed.colors;
    const isLight = parsed.mode === 'light' || isColorBright(c.background);
    const accent = c.accent || c.caret || '#f59e0b';
    return {
      id: 'custom-' + (parsed.id || 'kk') + '-' + Date.now().toString(36),
      name: parsed.name || 'Impor .kktema',
      category: 'Kustom Saya',
      isLight,
      isCustom: true,
      vars: {
        '--bg': c.background,
        '--bg-elev': c.bgElev || adjustHex(c.background, isLight ? 8 : 10),
        '--surface': c.surface || adjustHex(c.background, isLight ? -12 : 20),
        '--surface-hover': adjustHex(c.surface || c.background, isLight ? -16 : 28),
        '--text': c.textUi || (isLight ? '#0f172a' : '#eef2ff'),
        '--sub': c.text || '#64748b',
        '--caret': c.caret || accent,
        '--accent': accent,
        '--accent-text': isColorBright(accent) ? '#0b0d12' : '#ffffff',
        '--ok': c.textTyped || '#e2e8f0',
        '--error': c.textError || '#f43f5e',
        '--error-extra': adjustHex(c.textError || '#f43f5e', -25),
        '--border': isLight ? 'rgba(15, 23, 42, 0.12)' : 'rgba(255, 255, 255, 0.1)'
      }
    };
  }
  throw new Error('Skema tema (.kktema / JSON) tidak dikenali');
}
