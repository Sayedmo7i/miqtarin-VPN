import 'package:flutter/material.dart';

/// MUQTAREN brand colors — hex values from DESIGN.md only.
abstract final class MqColors {
  static const Color pine = Color(0xFF0F4C3A);
  static const Color emerald = Color(0xFF22C55E);
  static const Color gold = Color(0xFFF6C667);
  static const Color canvas = Color(0xFFF8FAFC);
  static const Color text = Color(0xFF1F2937);
  static const Color obsidian = Color(0xFF081B14);

  static const Color surface = Color(0xFF0E261D);
  static const Color elevated = Color(0xFF133327);
  static const Color steel = Color(0xFF8FA89E);
  static const Color muted = Color(0xFF5D796F);
  static const Color textMuted = Color(0xFF4B5563);

  static Color mutedInk(bool isDark) => isDark ? steel : textMuted;
  static Color accentInk(bool isDark) => isDark ? emerald : pine;
  static Color queueInk(bool isDark) => isDark ? gold : text;
  static Color cardBorder(bool isDark) =>
      isDark ? canvas.withValues(alpha: 0.12) : text.withValues(alpha: 0.10);
}