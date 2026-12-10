#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
// KetikKilat — Aplikasi Latihan Ketik Cepat Native Windows (GPU-Accelerated, Zero Edge/WebView, <= 10 MB)

mod engine;
mod storage;
mod themes;

use eframe::egui::{self, Color32, FontFamily, FontId, Key, Pos2, Rect, RichText, Rounding, Sense, Stroke, Vec2};
use engine::{finger_hint, CharStatus, TypingEngine, TypingMode, LESSONS};
use std::time::{Instant, SystemTime, UNIX_EPOCH};
use storage::{BgPattern, UserStore};
use themes::{color_to_hex, contrast_ratio, core_builtin_themes, lazy_load_extended_pack, parse_hex, KkTheme, ThemeColors};

#[derive(PartialEq, Eq, Clone, Copy)]
enum ActiveScreen {
    Arena,
    Lessons,
    Themes,
    ThemeEditor,
    Stats,
}

struct KetikKilatApp {
    engine: TypingEngine,
    store: UserStore,
    themes: Vec<KkTheme>,
    extended_themes_loaded: bool,
    active_theme: KkTheme,
    screen: ActiveScreen,
    theme_search: String,
    theme_cat: String,
    editor_draft: KkTheme,
    kktema_json_buf: String,
    status_toast: Option<(String, Instant)>,
    today_key: String,
    last_frame_ms: f32,
    adaptive_zero_fx: bool,
}

impl KetikKilatApp {
    fn new() -> Self {
        let now_epoch = SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_secs()).unwrap_or(2026);
        let day_num = now_epoch / 86_400;
        let today_key = format!("day-{}", day_num);

        let store = UserStore::load();
        let mut themes = core_builtin_themes();
        for ct in &store.custom_themes {
            themes.insert(0, ct.clone());
        }
        let active_theme = themes
            .iter()
            .find(|t| t.id == store.active_theme_id)
            .cloned()
            .unwrap_or_else(|| themes[0].clone());
        let editor_draft = active_theme.clone();

        let mut engine = TypingEngine::new(now_epoch);
        engine.reset(&store.key_stats, &today_key);

        Self {
            engine,
            store,
            themes,
            extended_themes_loaded: false,
            active_theme,
            screen: ActiveScreen::Arena,
            theme_search: String::new(),
            theme_cat: "Semua".to_string(),
            editor_draft,
            kktema_json_buf: String::new(),
            status_toast: None,
            today_key,
            last_frame_ms: 4.0,
            adaptive_zero_fx: false,
        }
    }

    fn toast(&mut self, msg: impl Into<String>) {
        self.status_toast = Some((msg.into(), Instant::now()));
    }

    fn ensure_extended_themes(&mut self) {
        if self.extended_themes_loaded {
            return;
        }
        self.extended_themes_loaded = true;
        if let Some(pack) = lazy_load_extended_pack() {
            let mut merged = self.store.custom_themes.clone();
            merged.extend(pack);
            self.themes = merged;
            if let Some(found) = self.themes.iter().find(|t| t.id == self.store.active_theme_id) {
                self.active_theme = found.clone();
            }
        }
    }

    fn restart_session(&mut self) {
        self.engine.reset(&self.store.key_stats, &self.today_key);
    }

    fn draw_procedural_background(&self, painter: &egui::Painter, rect: Rect, sub_col: Color32, accent_col: Color32) {
        if self.adaptive_zero_fx || self.store.bg_pattern == BgPattern::Solid {
            return;
        }
        let faint = Color32::from_rgba_unmultiplied(sub_col.r(), sub_col.g(), sub_col.b(), 18);
        let accent_faint = Color32::from_rgba_unmultiplied(accent_col.r(), accent_col.g(), accent_col.b(), 20);

        match self.store.bg_pattern {
            BgPattern::Solid => {}
            BgPattern::Grid => {
                let step = 38.0;
                let mut x = rect.left();
                while x < rect.right() {
                    painter.line_segment([Pos2::new(x, rect.top()), Pos2::new(x, rect.bottom())], Stroke::new(1.0, faint));
                    x += step;
                }
                let mut y = rect.top();
                while y < rect.bottom() {
                    painter.line_segment([Pos2::new(rect.left(), y), Pos2::new(rect.right(), y)], Stroke::new(1.0, faint));
                    y += step;
                }
            }
            BgPattern::Dots => {
                let step = 28.0;
                let mut y = rect.top() + 14.0;
                while y < rect.bottom() {
                    let mut x = rect.left() + 14.0;
                    while x < rect.right() {
                        painter.circle_filled(Pos2::new(x, y), 1.3, faint);
                        x += step;
                    }
                    y += step;
                }
            }
            BgPattern::Hexagon | BgPattern::BatikKawung => {
                let step = 56.0;
                let r = if self.store.bg_pattern == BgPattern::BatikKawung { 22.0 } else { 18.0 };
                let mut y = rect.top() + 28.0;
                while y < rect.bottom() {
                    let mut x = rect.left() + 28.0;
                    while x < rect.right() {
                        painter.circle_stroke(Pos2::new(x, y), r, Stroke::new(1.0, accent_faint));
                        if self.store.bg_pattern == BgPattern::BatikKawung {
                            painter.circle_filled(Pos2::new(x, y), 2.5, accent_faint);
                        }
                        x += step;
                    }
                    y += step;
                }
            }
        }
    }
}

impl eframe::App for KetikKilatApp {
    fn update(&mut self, ctx: &egui::Context, _frame: &mut eframe::Frame) {
        let frame_start = Instant::now();
        let bg = parse_hex(&self.active_theme.colors.background);
        let elev = parse_hex(&self.active_theme.colors.bg_elev);
        let surf = parse_hex(&self.active_theme.colors.surface);
        let text_ui = parse_hex(&self.active_theme.colors.text_ui);
        let text_sub = parse_hex(&self.active_theme.colors.text);
        let text_ok = parse_hex(&self.active_theme.colors.text_typed);
        let text_err = parse_hex(&self.active_theme.colors.text_error);
        let accent = parse_hex(&self.active_theme.colors.accent);

        let mut visuals = if self.active_theme.mode == "light" {
            egui::Visuals::light()
        } else {
            egui::Visuals::dark()
        };
        visuals.panel_fill = bg;
        visuals.window_fill = elev;
        visuals.widgets.noninteractive.bg_fill = surf;
        visuals.widgets.inactive.bg_fill = surf;
        visuals.override_text_color = Some(text_ui);
        visuals.selection.bg_fill = accent;
        ctx.set_visuals(visuals);

        // Global shortcuts & Zero-Lag Typing Hot-Path Input Capture
        let was_finished = self.engine.finished;
        ctx.input(|i| {
            if i.modifiers.ctrl && i.key_pressed(Key::K) {
                self.ensure_extended_themes();
                self.screen = if self.screen == ActiveScreen::Themes { ActiveScreen::Arena } else { ActiveScreen::Themes };
            }
            if i.key_pressed(Key::Escape) {
                if self.screen != ActiveScreen::Arena {
                    self.screen = ActiveScreen::Arena;
                } else {
                    self.engine.reset(&self.store.key_stats, &self.today_key);
                }
            }
            if self.screen == ActiveScreen::Arena {
                let now = Instant::now();
                for ev in &i.events {
                    match ev {
                        egui::Event::Text(txt) => {
                            for ch in txt.chars() {
                                if !ch.is_control() {
                                    self.engine.on_char(ch, now);
                                }
                            }
                        }
                        egui::Event::Key { key: Key::Backspace, pressed: true, .. } => {
                            self.engine.on_backspace();
                        }
                        _ => {}
                    }
                }
            }
        });

        let now = Instant::now();
        self.engine.tick(now);
        if !was_finished && self.engine.finished {
            if let Some(res) = self.engine.last_result.clone() {
                let is_pb = self.store.record_session(res, &self.engine.session_key_stats, &self.today_key);
                if is_pb {
                    self.toast("🏆 Rekor Pribadi (PB) Baru!");
                }
            }
        }
        if self.engine.started_at.is_some() && !self.engine.finished {
            ctx.request_repaint_after(std::time::Duration::from_millis(33));
        }

        // Top Navigation Bar (Hidden during Zen running mode — PRD F-011)
        let zen_running = self.engine.mode == TypingMode::Zen && self.engine.started_at.is_some() && !self.engine.finished;
        if !zen_running {
            egui::TopBottomPanel::top("kk_topbar")
                .frame(egui::Frame::none().fill(elev).inner_margin(egui::Margin::symmetric(20.0, 11.0)))
                .show(ctx, |ui| {
                    ui.horizontal_wrapped(|ui| {
                        ui.label(RichText::new("⚡ KetikKilat").size(19.0).strong().color(accent));
                        ui.label(RichText::new("NATIVE GPU · ≤10MB").size(11.0).color(text_sub));
                        ui.separator();

                        if ui.selectable_label(self.screen == ActiveScreen::Arena, "⌨ Latihan").clicked() {
                            self.screen = ActiveScreen::Arena;
                        }
                        if ui.selectable_label(self.screen == ActiveScreen::Lessons, "🎓 10 Jari").clicked() {
                            self.screen = ActiveScreen::Lessons;
                        }
                        if ui.selectable_label(self.screen == ActiveScreen::Themes, "🎨 140+ Tema (Ctrl+K)").clicked() {
                            self.ensure_extended_themes();
                            self.screen = ActiveScreen::Themes;
                        }
                        if ui.selectable_label(self.screen == ActiveScreen::ThemeEditor, "✨ Editor .kktema").clicked() {
                            self.editor_draft = self.active_theme.clone();
                            self.screen = ActiveScreen::ThemeEditor;
                        }
                        if ui.selectable_label(self.screen == ActiveScreen::Stats, "📊 Statistik & Heatmap").clicked() {
                            self.screen = ActiveScreen::Stats;
                        }

                        ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                            if ui.checkbox(&mut self.store.show_perf_overlay, "FPS").changed() {
                                self.store.save();
                            }
                            if self.store.show_perf_overlay {
                                let fps = (1000.0 / self.last_frame_ms.max(0.5)).min(240.0);
                                ui.label(RichText::new(format!("{:.0} FPS ({:.1}ms)", fps, self.last_frame_ms)).size(11.5).color(accent));
                            }
                            ui.label(RichText::new(format!("🔥 {} hr · {} XP", self.store.streak_days, self.store.xp)).size(12.0).color(text_sub));
                        });
                    });
                });
        }

        egui::CentralPanel::default()
            .frame(egui::Frame::none().fill(bg).inner_margin(egui::Margin::symmetric(26.0, 18.0)))
            .show(ctx, |ui| {
                let bg_rect = ui.max_rect();
                self.draw_procedural_background(ui.painter(), bg_rect, text_sub, accent);

                match self.screen {
                    ActiveScreen::Arena => self.render_arena(ui, elev, surf, text_ui, text_sub, text_ok, text_err, accent),
                    ActiveScreen::Lessons => self.render_lessons(ui, elev, text_sub, accent),
                    ActiveScreen::Themes => self.render_theme_gallery(ui, elev, text_sub, accent),
                    ActiveScreen::ThemeEditor => self.render_theme_editor(ui, elev, text_sub, accent),
                    ActiveScreen::Stats => self.render_stats(ui, elev, text_sub, text_ok, text_err, accent),
                }

                if let Some((msg, ts)) = &self.status_toast {
                    if ts.elapsed().as_secs_f32() < 2.8 {
                        egui::Area::new(egui::Id::new("kk_toast"))
                            .anchor(egui::Align2::RIGHT_BOTTOM, Vec2::new(-22.0, -22.0))
                            .show(ctx, |ui| {
                                egui::Frame::none()
                                    .fill(elev)
                                    .stroke(Stroke::new(1.5, accent))
                                    .rounding(Rounding::same(10.0))
                                    .inner_margin(egui::Margin::symmetric(14.0, 9.0))
                                    .show(ui, |ui| {
                                        ui.label(RichText::new(msg).strong().color(text_ui));
                                    });
                            });
                    }
                }
            });

        // Track frame budget for Adaptive Quality (PRD 11.3.4)
        let elapsed_ms = frame_start.elapsed().as_secs_f32() * 1000.0;
        self.last_frame_ms = self.last_frame_ms * 0.85 + elapsed_ms * 0.15;
        if self.last_frame_ms > 18.5 && !self.adaptive_zero_fx {
            self.adaptive_zero_fx = true;
        }
    }
}

impl KetikKilatApp {
    #[allow(clippy::too_many_arguments)]
    fn render_arena(
        &mut self,
        ui: &mut egui::Ui,
        elev: Color32,
        surf: Color32,
        text_ui: Color32,
        text_sub: Color32,
        text_ok: Color32,
        text_err: Color32,
        accent: Color32,
    ) {
        let now = Instant::now();
        let (wpm, raw_wpm, acc, elapsed) = self.engine.live_metrics(now);

        // Mode Selector Bar
        ui.horizontal_wrapped(|ui| {
            let modes = [
                TypingMode::Duration,
                TypingMode::Words,
                TypingMode::Lessons,
                TypingMode::Adaptive,
                TypingMode::Daily,
                TypingMode::NumbersSymbols,
                TypingMode::Code,
                TypingMode::Zen,
            ];
            for m in modes {
                if ui.selectable_label(self.engine.mode == m, m.label()).clicked() {
                    self.engine.mode = m;
                    self.restart_session();
                }
            }
            ui.separator();
            if self.engine.mode == TypingMode::Duration {
                for d in [15_u32, 30, 60, 120] {
                    if ui.selectable_label(self.engine.duration_limit == d, format!("{}d", d)).clicked() {
                        self.engine.duration_limit = d;
                        self.restart_session();
                    }
                }
            } else if self.engine.mode == TypingMode::Words {
                for w in [10_usize, 25, 50, 100] {
                    if ui.selectable_label(self.engine.word_target == w, format!("{} kata", w)).clicked() {
                        self.engine.word_target = w;
                        self.restart_session();
                    }
                }
            }
            ui.separator();
            let lang_lbl = if self.engine.lang_id { "🇮🇩 ID" } else { "🇬🇧 EN" };
            if ui.button(lang_lbl).clicked() {
                self.engine.lang_id = !self.engine.lang_id;
                self.restart_session();
            }
            if ui.selectable_label(self.engine.hardcore, "⚡ Hardcore").clicked() {
                self.engine.hardcore = !self.engine.hardcore;
                self.restart_session();
            }
            if ui.selectable_label(self.store.show_keyboard, "⌨ Peta Jari").clicked() {
                self.store.show_keyboard = !self.store.show_keyboard;
                self.store.save();
            }
        });

        ui.add_space(12.0);

        // Live Telemetry HUD
        ui.horizontal(|ui| {
            let time_display = if self.engine.mode == TypingMode::Duration {
                let rem = (self.engine.duration_limit as f32 - elapsed).max(0.0).ceil() as u32;
                format!("{}d", rem)
            } else {
                format!("{:.0}d", elapsed)
            };
            for (lbl, val, hi) in [
                ("WAKTU", time_display, true),
                ("WPM", wpm.to_string(), true),
                ("AKURASI", format!("{:.0}%", acc), false),
                ("RAW", raw_wpm.to_string(), false),
                ("STREAK", self.engine.combo.to_string(), false),
            ] {
                egui::Frame::none()
                    .fill(elev)
                    .rounding(Rounding::same(12.0))
                    .inner_margin(egui::Margin::symmetric(16.0, 10.0))
                    .show(ui, |ui| {
                        ui.vertical(|ui| {
                            ui.label(RichText::new(val).size(22.0).strong().color(if hi { accent } else { text_ui }));
                            ui.label(RichText::new(lbl).size(10.5).color(text_sub));
                        });
                    });
            }
        });

        ui.add_space(14.0);

        // Typing Arena Card or Result Screen
        if let Some(res) = self.engine.last_result.clone() {
            egui::Frame::none()
                .fill(elev)
                .stroke(Stroke::new(1.5, accent))
                .rounding(Rounding::same(16.0))
                .inner_margin(egui::Margin::same(22.0))
                .show(ui, |ui| {
                    ui.horizontal(|ui| {
                        ui.heading(RichText::new(format!("✨ Hasil {} — {} WPM", res.mode_label, res.wpm)).color(accent));
                        ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                            if ui.button("↻ Ulangi (Esc)").clicked() {
                                self.restart_session();
                            }
                        });
                    });
                    ui.add_space(8.0);
                    ui.horizontal_wrapped(|ui| {
                        ui.label(RichText::new(format!("Akurasi: {:.1}%", res.accuracy)).size(16.0).strong());
                        ui.separator();
                        ui.label(RichText::new(format!("Raw WPM: {}", res.raw_wpm)).size(16.0));
                        ui.separator();
                        ui.label(RichText::new(format!("Konsistensi: {}%", res.consistency)).size(16.0));
                        ui.separator();
                        ui.label(RichText::new(format!("Karakter Benar/Salah: {}/{}", res.correct_chars, res.error_chars)).size(16.0));
                        ui.separator();
                        ui.label(RichText::new(format!("Max Streak: {}", res.max_combo)).size(16.0));
                    });

                    // Per-Second Speed Graph (PRD F-020)
                    if res.samples.len() > 1 {
                        ui.add_space(12.0);
                        ui.label(RichText::new("Grafik Kecepatan per Detik (WPM):").size(12.0).color(text_sub));
                        let (rect, _) = ui.allocate_exact_size(Vec2::new(ui.available_width(), 110.0), Sense::hover());
                        let painter = ui.painter_at(rect);
                        painter.rect_filled(rect, Rounding::same(10.0), surf);
                        let max_y = res.samples.iter().map(|s| s.wpm.max(40)).max().unwrap_or(60) as f32;
                        let pts: Vec<Pos2> = res
                            .samples
                            .iter()
                            .enumerate()
                            .map(|(idx, s)| {
                                let x = rect.left() + 12.0 + (idx as f32 / (res.samples.len() - 1) as f32) * (rect.width() - 24.0);
                                let y = rect.bottom() - 12.0 - (s.wpm as f32 / max_y) * (rect.height() - 24.0);
                                Pos2::new(x, y)
                            })
                            .collect();
                        for pair in pts.windows(2) {
                            painter.line_segment([pair[0], pair[1]], Stroke::new(2.5, accent));
                        }
                    }
                });
        } else {
            // Active Typing Text Card (Virtualized window around cursor for O(1) constant frame time)
            egui::Frame::none()
                .fill(elev)
                .rounding(Rounding::same(16.0))
                .inner_margin(egui::Margin::same(24.0))
                .show(ui, |ui| {
                    let start = self.engine.cursor.saturating_sub(95);
                    let end = (self.engine.cursor + 210).min(self.engine.cells.len());
                    let mut job = egui::text::LayoutJob::default();
                    let font_id = FontId::new(self.store.font_size, FontFamily::Monospace);

                    for idx in start..end {
                        let cell = self.engine.cells[idx];
                        let is_caret = idx == self.engine.cursor;
                        let mut fmt = egui::TextFormat {
                            font_id: font_id.clone(),
                            color: match cell.status {
                                CharStatus::Pending => text_sub,
                                CharStatus::Correct => text_ok,
                                CharStatus::Wrong => text_err,
                            },
                            ..Default::default()
                        };
                        if is_caret {
                            fmt.background = Color32::from_rgba_unmultiplied(accent.r(), accent.g(), accent.b(), 65);
                            fmt.underline = Stroke::new(2.5, accent);
                            fmt.color = text_ui;
                        } else if cell.status == CharStatus::Wrong {
                            fmt.underline = Stroke::new(2.0, text_err);
                        }
                        let mut buf = [0u8; 4];
                        job.append(cell.expected.encode_utf8(&mut buf), 0.0, fmt);
                    }
                    ui.label(job);
                });
        }

        ui.add_space(10.0);
        ui.horizontal(|ui| {
            if ui.button("↻ Mulai Ulang (Esc)").clicked() {
                self.restart_session();
            }
            if self.engine.mode == TypingMode::Zen && self.engine.started_at.is_some() && !self.engine.finished {
                if ui.button("✓ Selesai & Lihat Hasil").clicked() {
                    self.engine.finish(Instant::now());
                }
            }
            ui.label(RichText::new("Ketik langsung di mana saja · Esc untuk ulangi · Ctrl+K buka 140+ Tema").size(11.5).color(text_sub));
        });

        // Live 10-Finger Keyboard Dock (PRD F-010)
        if self.store.show_keyboard && !self.engine.finished {
            ui.add_space(12.0);
            let target_ch = self.engine.current_expected_char();
            egui::Frame::none()
                .fill(elev)
                .rounding(Rounding::same(14.0))
                .inner_margin(egui::Margin::same(14.0))
                .show(ui, |ui| {
                    if let Some(ch) = target_ch {
                        let (fname, rgb) = finger_hint(ch);
                        let fcol = Color32::from_rgb(rgb[0], rgb[1], rgb[2]);
                        let key_lbl = if ch == ' ' { "SPASI".to_string() } else { ch.to_uppercase().to_string() };
                        ui.label(RichText::new(format!("🖐 Gunakan {} untuk tombol [{}]", fname, key_lbl)).size(12.5).strong().color(fcol));
                        ui.add_space(6.0);
                    }

                    let rows: &[&[char]] = &[
                        &['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
                        &['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';'],
                        &['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/'],
                    ];
                    for row in rows {
                        ui.horizontal(|ui| {
                            for &k in *row {
                                let is_target = target_ch.map(|c| c.to_ascii_lowercase() == k).unwrap_or(false);
                                let (_, rgb) = finger_hint(k);
                                let zone_col = Color32::from_rgb(rgb[0], rgb[1], rgb[2]);
                                let fill = if is_target { accent } else { surf };
                                let txt_col = if is_target { Color32::BLACK } else { text_ui };
                                egui::Frame::none()
                                    .fill(fill)
                                    .stroke(Stroke::new(if is_target { 2.0 } else { 1.0 }, zone_col))
                                    .rounding(Rounding::same(7.0))
                                    .inner_margin(egui::Margin::symmetric(11.0, 7.0))
                                    .show(ui, |ui| {
                                        ui.label(RichText::new(k.to_ascii_uppercase().to_string()).monospace().strong().color(txt_col));
                                    });
                            }
                        });
                    }
                });
        }
    }

    fn render_lessons(&mut self, ui: &mut egui::Ui, elev: Color32, text_sub: Color32, accent: Color32) {
        ui.heading(RichText::new("🎓 Kurikulum Mengetik 10 Jari Terstruktur (F-010)").color(accent));
        ui.label(RichText::new("Pilih pelajaran dari Baris Home (F & J) hingga Ujian Master 10 Jari.").color(text_sub));
        ui.add_space(10.0);

        egui::ScrollArea::vertical().show(ui, |ui| {
            for (idx, lesson) in LESSONS.iter().enumerate() {
                egui::Frame::none()
                    .fill(elev)
                    .rounding(Rounding::same(12.0))
                    .inner_margin(egui::Margin::same(14.0))
                    .show(ui, |ui| {
                        ui.horizontal(|ui| {
                            ui.vertical(|ui| {
                                ui.label(RichText::new(lesson.title).strong().size(15.0));
                                ui.label(RichText::new(format!("Tombol Fokus: {}  •  Target: {} WPM", lesson.keys, lesson.target_wpm)).size(12.0).color(text_sub));
                            });
                            ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                                if ui.button("▶ Mulai Pelajaran").clicked() {
                                    self.engine.mode = TypingMode::Lessons;
                                    self.engine.lesson_idx = idx;
                                    self.store.show_keyboard = true;
                                    self.restart_session();
                                    self.screen = ActiveScreen::Arena;
                                }
                            });
                        });
                    });
                ui.add_space(6.0);
            }
        });
    }

    fn render_theme_gallery(&mut self, ui: &mut egui::Ui, elev: Color32, text_sub: Color32, accent: Color32) {
        ui.horizontal_wrapped(|ui| {
            ui.heading(RichText::new(format!("🎨 Galeri {} Tema KetikKilat", self.themes.len())).color(accent));
            ui.add_space(12.0);
            ui.add(egui::TextEdit::singleline(&mut self.theme_search).hint_text("Cari tema (Batik, Neon, Dracula, WCAG...)"));
            ui.separator();
            for pat in [BgPattern::Solid, BgPattern::Grid, BgPattern::Dots, BgPattern::Hexagon, BgPattern::BatikKawung] {
                if ui.selectable_label(self.store.bg_pattern == pat, pat.label()).clicked() {
                    self.store.bg_pattern = pat;
                    self.store.save();
                }
            }
        });
        ui.add_space(8.0);

        let cats = ["Semua", "Nusantara", "Studio Dark", "Light & Paper", "Coding IDE", "Neon & Cyber", "Aksesibilitas & Musiman", "Kustom Saya"];
        ui.horizontal_wrapped(|ui| {
            for c in cats {
                if ui.selectable_label(self.theme_cat == c, c).clicked() {
                    self.theme_cat = c.to_string();
                }
            }
        });
        ui.add_space(10.0);

        let q = self.theme_search.to_lowercase();
        let filtered: Vec<KkTheme> = self
            .themes
            .iter()
            .filter(|t| {
                let cat_ok = self.theme_cat == "Semua" || t.category == self.theme_cat;
                let q_ok = q.is_empty() || t.name.to_lowercase().contains(&q) || t.category.to_lowercase().contains(&q);
                cat_ok && q_ok
            })
            .cloned()
            .collect();

        let mut picked: Option<KkTheme> = None;
        egui::ScrollArea::vertical().show(ui, |ui| {
            ui.horizontal_wrapped(|ui| {
                for t in &filtered {
                    let t_bg = parse_hex(&t.colors.bg_elev);
                    let t_txt = parse_hex(&t.colors.text_typed);
                    let t_acc = parse_hex(&t.colors.accent);
                    let ratio = contrast_ratio(t_txt, t_bg);
                    let is_active = t.id == self.active_theme.id;

                    egui::Frame::none()
                        .fill(t_bg)
                        .stroke(Stroke::new(if is_active { 2.5 } else { 1.0 }, if is_active { accent } else { t_acc }))
                        .rounding(Rounding::same(12.0))
                        .inner_margin(egui::Margin::same(12.0))
                        .show(ui, |ui| {
                            ui.set_width(185.0);
                            ui.vertical(|ui| {
                                ui.label(RichText::new(&t.name).strong().color(t_txt));
                                ui.label(RichText::new(format!("{} · {:.1}:1", t.category, ratio)).size(11.0).color(text_sub));
                                if ui.button("Pakai Tema").clicked() {
                                    picked = Some(t.clone());
                                }
                            });
                        });
                }
            });
        });

        if let Some(t) = picked {
            self.store.active_theme_id = t.id.clone();
            self.active_theme = t;
            self.store.save();
            self.toast("🎨 Tema berhasil diterapkan!");
        }
    }

    fn render_theme_editor(&mut self, ui: &mut egui::Ui, elev: Color32, text_sub: Color32, accent: Color32) {
        ui.heading(RichText::new("✨ Editor Tema Kustom & Pemeriksa Kontras WCAG (.kktema)").color(accent));
        ui.add_space(8.0);

        let mut c_bg = parse_hex(&self.editor_draft.colors.background);
        let mut c_elev = parse_hex(&self.editor_draft.colors.bg_elev);
        let mut c_sub = parse_hex(&self.editor_draft.colors.text);
        let mut c_ok = parse_hex(&self.editor_draft.colors.text_typed);
        let mut c_err = parse_hex(&self.editor_draft.colors.text_error);
        let mut c_acc = parse_hex(&self.editor_draft.colors.accent);

        let ratio = contrast_ratio(c_ok, c_elev);
        egui::Frame::none()
            .fill(elev)
            .rounding(Rounding::same(14.0))
            .inner_margin(egui::Margin::same(18.0))
            .show(ui, |ui| {
                ui.horizontal(|ui| {
                    ui.label("Nama Tema:");
                    ui.text_edit_singleline(&mut self.editor_draft.name);
                    ui.separator();
                    let badge_txt = if ratio >= 7.0 {
                        format!("✓ WCAG AAA ({:.2}:1)", ratio)
                    } else if ratio >= 4.5 {
                        format!("✓ WCAG AA ({:.2}:1)", ratio)
                    } else {
                        format!("⚠ Kontras Rendah ({:.2}:1 < 4.5:1)", ratio)
                    };
                    ui.label(RichText::new(badge_txt).strong().color(if ratio >= 4.5 { Color32::GREEN } else { Color32::RED }));
                });

                ui.add_space(10.0);
                let mut changed = false;
                ui.horizontal_wrapped(|ui| {
                    changed |= ui.color_edit_button_srgba(&mut c_bg).changed();
                    ui.label("Latar Utama");
                    changed |= ui.color_edit_button_srgba(&mut c_elev).changed();
                    ui.label("Kartu Ketik");
                    changed |= ui.color_edit_button_srgba(&mut c_sub).changed();
                    ui.label("Teks Awal");
                    changed |= ui.color_edit_button_srgba(&mut c_ok).changed();
                    ui.label("Huruf Benar");
                    changed |= ui.color_edit_button_srgba(&mut c_err).changed();
                    ui.label("Huruf Salah");
                    changed |= ui.color_edit_button_srgba(&mut c_acc).changed();
                    ui.label("Aksen & Kursor");
                });

                ui.add_space(8.0);
                ui.horizontal(|ui| {
                    ui.label("Ukuran Font:");
                    if ui.add(egui::Slider::new(&mut self.store.font_size, 18.0..=38.0).suffix(" px")).changed() {
                        self.store.save();
                    }
                });

                if changed {
                    self.editor_draft.colors = ThemeColors {
                        background: color_to_hex(c_bg),
                        bg_elev: color_to_hex(c_elev),
                        surface: color_to_hex(c_elev),
                        text_ui: color_to_hex(c_ok),
                        text: color_to_hex(c_sub),
                        text_typed: color_to_hex(c_ok),
                        text_error: color_to_hex(c_err),
                        caret: color_to_hex(c_acc),
                        accent: color_to_hex(c_acc),
                    };
                    self.active_theme = self.editor_draft.clone();
                }

                ui.add_space(12.0);
                ui.horizontal_wrapped(|ui| {
                    if ui.button("💾 Simpan Tema Kustom").clicked() {
                        let mut saved = self.editor_draft.clone();
                        saved.id = format!("custom-{}", self.store.custom_themes.len() + 1);
                        saved.category = "Kustom Saya".to_string();
                        self.store.custom_themes.insert(0, saved.clone());
                        self.themes.insert(0, saved.clone());
                        self.store.active_theme_id = saved.id.clone();
                        self.active_theme = saved;
                        self.store.save();
                        self.toast("💾 Tema kustom disimpan!");
                    }
                    if ui.button("📤 Ekspor File .kktema").clicked() {
                        if let Ok(json) = serde_json::to_string_pretty(&self.editor_draft) {
                            let _ = std::fs::write("tema-kustom.kktema", &json);
                            self.kktema_json_buf = json;
                            self.toast("📦 Tersimpan ke tema-kustom.kktema!");
                        }
                    }
                    if ui.button("📥 Impor JSON .kktema di Bawah").clicked() {
                        if let Ok(mut parsed) = serde_json::from_str::<KkTheme>(&self.kktema_json_buf) {
                            parsed.category = "Kustom Saya".to_string();
                            self.store.custom_themes.insert(0, parsed.clone());
                            self.themes.insert(0, parsed.clone());
                            self.active_theme = parsed;
                            self.store.save();
                            self.toast("📥 Tema .kktema berhasil diimpor!");
                        } else {
                            self.toast("⚠ Format JSON .kktema tidak valid");
                        }
                    }
                });

                ui.add_space(8.0);
                ui.label(RichText::new("JSON .kktema (Bisa dibagi antar edisi Web, Rust Windows & Flutter Android):").size(11.5).color(text_sub));
                ui.add(egui::TextEdit::multiline(&mut self.kktema_json_buf).desired_rows(6).desired_width(f32::INFINITY));
            });
    }

    fn render_stats(&mut self, ui: &mut egui::Ui, elev: Color32, text_sub: Color32, text_ok: Color32, text_err: Color32, accent: Color32) {
        let total = self.store.history.len();
        let best = self.store.history.iter().map(|h| h.wpm).max().unwrap_or(0);
        let avg = if total > 0 {
            self.store.history.iter().map(|h| h.wpm).sum::<u32>() / total as u32
        } else {
            0
        };

        ui.horizontal(|ui| {
            ui.heading(RichText::new("📊 Statistik, Heatmap Keyboard & Riwayat").color(accent));
            ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                if ui.button("📥 Ekspor CSV").clicked() {
                    match self.store.export_csv() {
                        Ok(p) => self.toast(format!("CSV disimpan: {}", p.display())),
                        Err(e) => self.toast(format!("Gagal ekspor: {}", e)),
                    }
                }
            });
        });
        ui.add_space(8.0);
        ui.label(RichText::new(format!("Rekor WPM: {}  •  Rata-rata: {} WPM  •  Total Sesi: {}  •  Streak: {} Hari", best, avg, total, self.store.streak_days)).size(14.5));
        ui.add_space(12.0);

        // QWERTY Error Heatmap (PRD F-023)
        egui::Frame::none()
            .fill(elev)
            .rounding(Rounding::same(12.0))
            .inner_margin(egui::Margin::same(14.0))
            .show(ui, |ui| {
                ui.label(RichText::new("Heatmap Akurasi Tombol (Hijau = Presisi · Merah = Perlu Latihan Adaptif)").size(12.0).color(text_sub));
                ui.add_space(6.0);
                let rows: &[&[char]] = &[
                    &['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
                    &['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
                    &['z', 'x', 'c', 'v', 'b', 'n', 'm'],
                ];
                for r in rows {
                    ui.horizontal(|ui| {
                        for &k in *r {
                            let col = if let Some(s) = self.store.key_stats.get(&k) {
                                if s.hits > 0 {
                                    let err_rate = s.errors as f32 / s.hits as f32;
                                    if err_rate > 0.12 { text_err } else { text_ok }
                                } else {
                                    text_sub
                                }
                            } else {
                                text_sub
                            };
                            ui.label(RichText::new(format!(" [{}] ", k.to_ascii_uppercase())).monospace().strong().color(col));
                        }
                    });
                }
            });

        ui.add_space(12.0);
        egui::ScrollArea::vertical().show(ui, |ui| {
            for h in self.store.history.iter().take(40) {
                ui.label(
                    RichText::new(format!(
                        "{:<18} | {:>3} WPM (Raw {:>3}) | Akurasi {:>5.1}% | Konsistensi {:>3}% | {:.1}d",
                        h.mode_label, h.wpm, h.raw_wpm, h.accuracy, h.consistency, h.elapsed_sec
                    ))
                    .monospace(),
                );
            }
        });
    }
}

fn main() -> eframe::Result<()> {
    let options = eframe::NativeOptions {
        viewport: egui::ViewportBuilder::default()
            .with_title("KetikKilat — Latihan Ketik Cepat Native (Zero-Lag · Tanpa WebView)")
            .with_inner_size([1100.0, 720.0])
            .with_min_inner_size([720.0, 480.0]),
        ..Default::default()
    };
    eframe::run_native("KetikKilat", options, Box::new(|_cc| Ok(Box::new(KetikKilatApp::new()))))
}
