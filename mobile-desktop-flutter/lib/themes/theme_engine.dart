// KetikKilat Theme & Procedural Background Engine (12 Built-in Core Themes + Lazy 140-Theme Asset Loader + WCAG Checker)
import 'dart:convert';
import 'dart:math';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

enum ProceduralPattern {
  solid('Polos'),
  aurora('Aurora'),
  grid('Grid Studio'),
  dots('Dot Matrix'),
  batik('Batik Kawung');

  final String label;
  const ProceduralPattern(this.label);
}

class KkTheme {
  final String id;
  final String name;
  final String category;
  final bool isLight;
  final Color bg;
  final Color bgElev;
  final Color surface;
  final Color textUi;
  final Color textSub;
  final Color textTyped;
  final Color textError;
  final Color accent;

  const KkTheme({
    required this.id,
    required this.name,
    required this.category,
    required this.isLight,
    required this.bg,
    required this.bgElev,
    required this.surface,
    required this.textUi,
    required this.textSub,
    required this.textTyped,
    required this.textError,
    required this.accent,
  });

  double get wcagContrast => contrastRatio(textTyped, bgElev);

  Map<String, dynamic> toKkTemaJson() => {
        'format': 'kktema',
        'id': id,
        'name': name,
        'category': category,
        'version': 1,
        'mode': isLight ? 'light' : 'dark',
        'colors': {
          'background': colorToHex(bg),
          'bgElev': colorToHex(bgElev),
          'surface': colorToHex(surface),
          'textUi': colorToHex(textUi),
          'text': colorToHex(textSub),
          'textTyped': colorToHex(textTyped),
          'textError': colorToHex(textError),
          'caret': colorToHex(accent),
          'accent': colorToHex(accent),
        },
      };

  factory KkTheme.fromJson(Map<String, dynamic> json) {
    final c = (json['colors'] as Map<String, dynamic>?) ?? {};
    final bg = parseHex(c['background'] as String? ?? '#0c0e14');
    return KkTheme(
      id: json['id'] as String? ?? 'custom-${DateTime.now().millisecondsSinceEpoch}',
      name: json['name'] as String? ?? 'Tema Kustom',
      category: json['category'] as String? ?? 'Kustom Saya',
      isLight: (json['mode'] as String?) == 'light',
      bg: bg,
      bgElev: parseHex(c['bgElev'] as String? ?? c['background'] as String? ?? '#131722'),
      surface: parseHex(c['surface'] as String? ?? '#191f2e'),
      textUi: parseHex(c['textUi'] as String? ?? c['textTyped'] as String? ?? '#eef2ff'),
      textSub: parseHex(c['text'] as String? ?? '#64748b'),
      textTyped: parseHex(c['textTyped'] as String? ?? '#e2e8f0'),
      textError: parseHex(c['textError'] as String? ?? '#f43f5e'),
      accent: parseHex(c['accent'] as String? ?? c['caret'] as String? ?? '#f59e0b'),
    );
  }
}

Color parseHex(String hex) {
  final clean = hex.trim().replaceFirst('#', '');
  if (clean.length == 6) {
    final val = int.tryParse('FF$clean', radix: 16) ?? 0xFF0C0E14;
    return Color(val);
  }
  return const Color(0xFF0C0E14);
}

String colorToHex(Color c) {
  final r = c.red.toRadixString(16).padLeft(2, '0');
  final g = c.green.toRadixString(16).padLeft(2, '0');
  final b = c.blue.toRadixString(16).padLeft(2, '0');
  return '#$r$g$b';
}

// WCAG 2.1 Contrast Ratio (PRD T-009)
double contrastRatio(Color a, Color b) {
  double lum(Color c) {
    double ch(int v) {
      final s = v / 255.0;
      return s <= 0.03928 ? s / 12.92 : pow((s + 0.055) / 1.055, 2.4).toDouble();
    }
    return 0.2126 * ch(c.red) + 0.7152 * ch(c.green) + 0.0722 * ch(c.blue);
  }

  final l1 = lum(a);
  final l2 = lum(b);
  final bright = max(l1, l2);
  final dark = min(l1, l2);
  return ((bright + 0.05) / (dark + 0.05));
}

// 10 Instant Built-in Core Themes (PRD Bagian 5.3 & 7.1: 0ms cold start)
List<KkTheme> buildCoreThemes() => [
      KkTheme(
        id: 'obsidian-amber', name: 'Obsidian Amber', category: 'Studio Dark', isLight: false,
        bg: parseHex('#0c0e14'), bgElev: parseHex('#131722'), surface: parseHex('#191f2e'),
        textUi: parseHex('#eef2ff'), textSub: parseHex('#64748b'), textTyped: parseHex('#e2e8f0'),
        textError: parseHex('#f43f5e'), accent: parseHex('#f59e0b'),
      ),
      KkTheme(
        id: 'batik-parang', name: 'Batik Parang Sogan', category: 'Nusantara', isLight: false,
        bg: parseHex('#18110c'), bgElev: parseHex('#241a12'), surface: parseHex('#332419'),
        textUi: parseHex('#fdf5e6'), textSub: parseHex('#9e846c'), textTyped: parseHex('#f3e5ab'),
        textError: parseHex('#ef4444'), accent: parseHex('#e09f3e'),
      ),
      KkTheme(
        id: 'raja-ampat', name: 'Raja Ampat Karst', category: 'Nusantara', isLight: false,
        bg: parseHex('#04181c'), bgElev: parseHex('#08262c'), surface: parseHex('#0e363e'),
        textUi: parseHex('#ecfeff'), textSub: parseHex('#528e99'), textTyped: parseHex('#a5f3fc'),
        textError: parseHex('#fb7185'), accent: parseHex('#06b6d4'),
      ),
      KkTheme(
        id: 'neon-tokyo', name: 'Neon Tokyo', category: 'Neon & Cyber', isLight: false,
        bg: parseHex('#090912'), bgElev: parseHex('#101122'), surface: parseHex('#1a1c36'),
        textUi: parseHex('#f0f9ff'), textSub: parseHex('#5b618a'), textTyped: parseHex('#a7f3d0'),
        textError: parseHex('#ff3b7f'), accent: parseHex('#00f5d4'),
      ),
      KkTheme(
        id: 'dracula', name: 'Dracula', category: 'Coding IDE', isLight: false,
        bg: parseHex('#282a36'), bgElev: parseHex('#21222c'), surface: parseHex('#343746'),
        textUi: parseHex('#f8f8f2'), textSub: parseHex('#6272a4'), textTyped: parseHex('#50fa7b'),
        textError: parseHex('#ff5555'), accent: parseHex('#bd93f9'),
      ),
      KkTheme(
        id: 'swiss-paper', name: 'Swiss Paper', category: 'Light & Paper', isLight: true,
        bg: parseHex('#f8fafc'), bgElev: parseHex('#ffffff'), surface: parseHex('#f1f5f9'),
        textUi: parseHex('#0f172a'), textSub: parseHex('#94a3b8'), textTyped: parseHex('#1e293b'),
        textError: parseHex('#dc2626'), accent: parseHex('#2563eb'),
      ),
      KkTheme(
        id: 'tenun-sumba', name: 'Tenun Ikat Sumba', category: 'Nusantara', isLight: true,
        bg: parseHex('#f6efe6'), bgElev: parseHex('#fffaf3'), surface: parseHex('#e8dac8'),
        textUi: parseHex('#2c1d14'), textSub: parseHex('#8f7563'), textTyped: parseHex('#422c1e'),
        textError: parseHex('#dc2626'), accent: parseHex('#b45309'),
      ),
      KkTheme(
        id: 'hc-dark-aaa', name: 'High Contrast Dark AAA', category: 'Aksesibilitas & Musiman', isLight: false,
        bg: parseHex('#000000'), bgElev: parseHex('#0a0a0a'), surface: parseHex('#171717'),
        textUi: parseHex('#ffffff'), textSub: parseHex('#a3a3a3'), textTyped: parseHex('#00ff88'),
        textError: parseHex('#ff4444'), accent: parseHex('#ffff00'),
      ),
    ];

// Lazy-load 140+ Themes Pack on demand when user opens Theme Gallery (PRD Bagian 12)
Future<List<KkTheme>> lazyLoadThemeCatalog() async {
  try {
    final raw = await rootBundle.loadString('assets/packs/themes-120.json');
    final decoded = jsonDecode(raw) as Map<String, dynamic>;
    final list = (decoded['themes'] as List<dynamic>? ?? []);
    return list.map((item) => KkTheme.fromJson(item as Map<String, dynamic>)).toList();
  } catch (_) {
    return buildCoreThemes();
  }
}

// 0 KB GPU CustomPainter for Procedural & Nusantara Backgrounds (PRD B-003 & B-004)
class ProceduralBgPainter extends CustomPainter {
  final ProceduralPattern pattern;
  final Color accent;
  final Color sub;

  const ProceduralBgPainter({
    required this.pattern,
    required this.accent,
    required this.sub,
  });

  @override
  void paint(Canvas canvas, Size size) {
    if (pattern == ProceduralPattern.solid) return;
    final linePaint = Paint()
      ..color = sub.withOpacity(0.08)
      ..strokeWidth = 1.0
      ..style = PaintingStyle.stroke;

    switch (pattern) {
      case ProceduralPattern.solid:
        break;
      case ProceduralPattern.aurora:
        final rect = Offset.zero & size;
        final grad = RadialGradient(
          center: const Alignment(-0.6, -0.7),
          radius: 1.1,
          colors: [accent.withOpacity(0.14), Colors.transparent],
        );
        canvas.drawRect(rect, Paint()..shader = grad.createShader(rect));
        break;
      case ProceduralPattern.grid:
        const step = 38.0;
        for (double x = 0; x < size.width; x += step) {
          canvas.drawLine(Offset(x, 0), Offset(x, size.height), linePaint);
        }
        for (double y = 0; y < size.height; y += step) {
          canvas.drawLine(Offset(0, y), Offset(size.width, y), linePaint);
        }
        break;
      case ProceduralPattern.dots:
        final dotPaint = Paint()..color = sub.withOpacity(0.14);
        const step = 28.0;
        for (double y = 14; y < size.height; y += step) {
          for (double x = 14; x < size.width; x += step) {
            canvas.drawCircle(Offset(x, y), 1.3, dotPaint);
          }
        }
        break;
      case ProceduralPattern.batik:
        final kawungPaint = Paint()
          ..color = accent.withOpacity(0.11)
          ..strokeWidth = 1.1
          ..style = PaintingStyle.stroke;
        const step = 54.0;
        for (double y = 27; y < size.height + step; y += step) {
          for (double x = 27; x < size.width + step; x += step) {
            canvas.drawCircle(Offset(x, y), 22.0, kawungPaint);
            canvas.drawCircle(Offset(x, y), 3.0, kawungPaint);
          }
        }
        break;
    }
  }

  @override
  bool shouldRepaint(covariant ProceduralBgPainter oldDelegate) =>
      oldDelegate.pattern != pattern || oldDelegate.accent != accent;
}
