// KetikKilat Theme Engine — 12 Built-in Core Themes + Lazy Loader for 140+ Shared JSON Pack + .kktema & WCAG Checker
use eframe::egui::Color32;
use serde::{Deserialize, Serialize};
use std::fs;
use std::path::Path;

#[derive(Clone, Serialize, Deserialize, Debug)]
pub struct ThemeColors {
    pub background: String,
    #[serde(default = "default_elev")]
    pub bg_elev: String,
    #[serde(default = "default_surface")]
    pub surface: String,
    #[serde(default = "default_text_ui")]
    pub text_ui: String,
    pub text: String,
    #[serde(rename = "textTyped", alias = "text_typed")]
    pub text_typed: String,
    #[serde(rename = "textError", alias = "text_error")]
    pub text_error: String,
    pub caret: String,
    pub accent: String,
}

fn default_elev() -> String { "#131722".to_string() }
fn default_surface() -> String { "#191f2e".to_string() }
fn default_text_ui() -> String { "#eef2ff".to_string() }

#[derive(Clone, Serialize, Deserialize, Debug)]
pub struct KkTheme {
    pub id: String,
    pub name: String,
    pub category: String,
    #[serde(default)]
    pub mode: String,
    pub colors: ThemeColors,
}

#[derive(Deserialize)]
struct SharedThemePack {
    themes: Vec<RawPackTheme>,
}

#[derive(Deserialize)]
struct RawPackTheme {
    id: String,
    name: String,
    category: String,
    mode: String,
    colors: RawPackColors,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct RawPackColors {
    background: String,
    bg_elev: Option<String>,
    surface: Option<String>,
    text_ui: Option<String>,
    text: String,
    text_typed: String,
    text_error: String,
    caret: String,
    accent: String,
}

pub fn parse_hex(hex: &str) -> Color32 {
    let h = hex.trim().trim_start_matches('#');
    if h.len() == 6 {
        let r = u8::from_str_radix(&h[0..2], 16).unwrap_or(15);
        let g = u8::from_str_radix(&h[2..4], 16).unwrap_or(18);
        let b = u8::from_str_radix(&h[4..6], 16).unwrap_or(26);
        Color32::from_rgb(r, g, b)
    } else {
        Color32::from_rgb(12, 14, 20)
    }
}

pub fn color_to_hex(c: Color32) -> String {
    format!("#{:02x}{:02x}{:02x}", c.r(), c.g(), c.b())
}

// WCAG 2.1 Contrast Ratio (PRD T-009: Minimum >= 4.5:1)
pub fn contrast_ratio(a: Color32, b: Color32) -> f32 {
    fn lum(c: Color32) -> f32 {
        let ch = |v: u8| -> f32 {
            let s = v as f32 / 255.0;
            if s <= 0.03928 { s / 12.92 } else { ((s + 0.055) / 1.055).powf(2.4) }
        };
        0.2126 * ch(c.r()) + 0.7152 * ch(c.g()) + 0.0722 * ch(c.b())
    }
    let l1 = lum(a);
    let l2 = lum(b);
    let (bright, dark) = if l1 > l2 { (l1, l2) } else { (l2, l1) };
    (bright + 0.05) / (dark + 0.05)
}

// 12 Built-in Core Themes (< 2 KB in binary for instant 0ms cold start)
pub fn core_builtin_themes() -> Vec<KkTheme> {
    let rows = [
        ("obsidian-amber", "Obsidian Amber", "Studio Dark", "dark", "#0c0e14", "#131722", "#191f2e", "#eef2ff", "#64748b", "#e2e8f0", "#f43f5e", "#f59e0b"),
        ("batik-parang", "Batik Parang Sogan", "Nusantara", "dark", "#18110c", "#241a12", "#332419", "#fdf5e6", "#9e846c", "#f3e5ab", "#ef4444", "#e09f3e"),
        ("raja-ampat", "Raja Ampat Karst", "Nusantara", "dark", "#04181c", "#08262c", "#0e363e", "#ecfeff", "#528e99", "#a5f3fc", "#fb7185", "#06b6d4"),
        ("bromo-senja", "Bromo Tengger Senja", "Nusantara", "dark", "#0f0e17", "#181624", "#232036", "#fff1e6", "#7c7699", "#fed7aa", "#f43f5e", "#fb923c"),
        ("neon-tokyo", "Neon Tokyo", "Neon & Cyber", "dark", "#090912", "#101122", "#1a1c36", "#f0f9ff", "#5b618a", "#a7f3d0", "#ff3b7f", "#00f5d4"),
        ("dracula", "Dracula", "Coding IDE", "dark", "#282a36", "#21222c", "#343746", "#f8f8f2", "#6272a4", "#50fa7b", "#ff5555", "#bd93f9"),
        ("catppuccin-mocha", "Catppuccin Mocha", "Coding IDE", "dark", "#1e1e2e", "#181825", "#313244", "#cdd6f4", "#6c7086", "#a6e3a1", "#f38ba8", "#cba6f7"),
        ("swiss-paper", "Swiss Paper", "Light & Paper", "light", "#f8fafc", "#ffffff", "#f1f5f9", "#0f172a", "#94a3b8", "#1e293b", "#dc2626", "#2563eb"),
        ("tenun-sumba", "Tenun Ikat Sumba", "Nusantara", "light", "#f6efe6", "#fffaf3", "#e8dac8", "#2c1d14", "#8f7563", "#422c1e", "#dc2626", "#b45309"),
        ("matrix-green", "Matrix Phosphor", "Retro & Terminal", "dark", "#040a05", "#08140a", "#0d2111", "#4ade80", "#1f6e3a", "#86efac", "#ef4444", "#22c55e"),
        ("hc-dark-aaa", "High Contrast Dark AAA", "Aksesibilitas & Musiman", "dark", "#000000", "#0a0a0a", "#171717", "#ffffff", "#a3a3a3", "#00ff88", "#ff4444", "#ffff00"),
        ("hc-light-aaa", "High Contrast Light AAA", "Aksesibilitas & Musiman", "light", "#ffffff", "#f8fafc", "#e2e8f0", "#000000", "#475569", "#000000", "#b91c1c", "#0038a8"),
    ];

    rows.into_iter()
        .map(|(id, name, cat, mode, bg, elev, surf, ui, sub, ok, err, acc)| KkTheme {
            id: id.to_string(),
            name: name.to_string(),
            category: cat.to_string(),
            mode: mode.to_string(),
            colors: ThemeColors {
                background: bg.to_string(),
                bg_elev: elev.to_string(),
                surface: surf.to_string(),
                text_ui: ui.to_string(),
                text: sub.to_string(),
                text_typed: ok.to_string(),
                text_error: err.to_string(),
                caret: acc.to_string(),
                accent: acc.to_string(),
            },
        })
        .collect()
}

// Lazy-loads the 140+ theme pack only when Theme Gallery is opened (PRD Bagian 12)
pub fn lazy_load_extended_pack() -> Option<Vec<KkTheme>> {
    let candidates = [
        "themes-120.json",
        "shared-packs/themes-120.json",
        "../shared-packs/themes-120.json",
    ];
    for p in candidates {
        if Path::new(p).exists() {
            if let Ok(raw) = fs::read_to_string(p) {
                if let Ok(pack) = serde_json::from_str::<SharedThemePack>(&raw) {
                    let mapped = pack
                        .themes
                        .into_iter()
                        .map(|t| KkTheme {
                            id: t.id,
                            name: t.name,
                            category: t.category,
                            mode: t.mode,
                            colors: ThemeColors {
                                bg_elev: t.colors.bg_elev.unwrap_or_else(|| t.colors.background.clone()),
                                surface: t.colors.surface.unwrap_or_else(|| t.colors.background.clone()),
                                text_ui: t.colors.text_ui.unwrap_or_else(|| t.colors.text_typed.clone()),
                                background: t.colors.background,
                                text: t.colors.text,
                                text_typed: t.colors.text_typed,
                                text_error: t.colors.text_error,
                                caret: t.colors.caret,
                                accent: t.colors.accent,
                            },
                        })
                        .collect();
                    return Some(mapped);
                }
            }
        }
    }
    None
}
