// KetikKilat Local Offline Storage — Batched Outside Typing Hot-Path (PRD 13.4 & 14)
use crate::engine::{KeyStat, TestResult};
use crate::themes::KkTheme;
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use std::fs;
use std::path::PathBuf;

#[derive(Clone, Copy, PartialEq, Eq, Serialize, Deserialize, Debug)]
pub enum BgPattern {
    Solid,
    Grid,
    Dots,
    Hexagon,
    BatikKawung,
}

impl BgPattern {
    pub fn label(&self) -> &'static str {
        match self {
            Self::Solid => "Polos",
            Self::Grid => "Grid Studio",
            Self::Dots => "Dot Matrix",
            Self::Hexagon => "Hexagon",
            Self::BatikKawung => "Batik Kawung",
        }
    }
}

#[derive(Clone, Serialize, Deserialize, Debug)]
pub struct UserStore {
    pub active_theme_id: String,
    pub font_size: f32,
    pub bg_pattern: BgPattern,
    pub show_keyboard: bool,
    pub show_perf_overlay: bool,
    pub streak_days: u32,
    pub last_active_date: String,
    pub xp: u32,
    pub personal_bests: BTreeMap<String, u32>,
    pub key_stats: BTreeMap<char, KeyStat>,
    pub custom_themes: Vec<KkTheme>,
    pub history: Vec<TestResult>,
}

impl Default for UserStore {
    fn default() -> Self {
        Self {
            active_theme_id: "obsidian-amber".to_string(),
            font_size: 26.0,
            bg_pattern: BgPattern::Grid,
            show_keyboard: true,
            show_perf_overlay: false,
            streak_days: 0,
            last_active_date: String::new(),
            xp: 0,
            personal_bests: BTreeMap::new(),
            key_stats: BTreeMap::new(),
            custom_themes: Vec::new(),
            history: Vec::new(),
        }
    }
}

impl UserStore {
    fn storage_path() -> PathBuf {
        let base = std::env::var("APPDATA")
            .map(PathBuf::from)
            .unwrap_or_else(|_| PathBuf::from("."));
        let dir = base.join("KetikKilat");
        let _ = fs::create_dir_all(&dir);
        dir.join("ketikkilat_state.json")
    }

    pub fn load() -> Self {
        let path = Self::storage_path();
        if let Ok(raw) = fs::read_to_string(path) {
            if let Ok(parsed) = serde_json::from_str::<Self>(&raw) {
                return parsed;
            }
        }
        Self::default()
    }

    pub fn save(&self) {
        let path = Self::storage_path();
        if let Ok(json) = serde_json::to_string_pretty(self) {
            let _ = fs::write(path, json);
        }
    }

    pub fn record_session(&mut self, res: TestResult, session_keys: &BTreeMap<char, KeyStat>, today: &str) -> bool {
        let pb_entry = self.personal_bests.entry(res.mode_label.clone()).or_insert(0);
        let is_new_pb = !res.hardcore_failed && res.wpm > *pb_entry;
        if is_new_pb {
            *pb_entry = res.wpm;
        }

        for (&k, v) in session_keys {
            let e = self.key_stats.entry(k).or_default();
            e.hits += v.hits;
            e.errors += v.errors;
        }

        if self.last_active_date != today {
            self.streak_days = self.streak_days.saturating_add(1);
            self.last_active_date = today.to_string();
        }
        self.xp += ((res.wpm as f32) * (res.accuracy / 100.0)).round() as u32 + 15;

        self.history.insert(0, res);
        if self.history.len() > 150 {
            self.history.truncate(150);
        }
        self.save();
        is_new_pb
    }

    pub fn export_csv(&self) -> Result<PathBuf, String> {
        let path = PathBuf::from("ketikkilat-riwayat-native.csv");
        let mut out = String::from("mode,wpm,raw_wpm,accuracy,consistency,elapsed_sec\n");
        for h in &self.history {
            out.push_str(&format!(
                "\"{}\",{},{},{:.1},{},{:.1}\n",
                h.mode_label, h.wpm, h.raw_wpm, h.accuracy, h.consistency, h.elapsed_sec
            ));
        }
        fs::write(&path, out).map_err(|e| e.to_string())?;
        Ok(path)
    }
}
