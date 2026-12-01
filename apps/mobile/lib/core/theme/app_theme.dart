import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

import 'mq_colors.dart';

abstract final class AppTheme {
  static const double controlMinHeight = 48;
  static const double radius = 8;

  static TextTheme _textTheme(Brightness brightness) {
    final base = GoogleFonts.tajawalTextTheme(
      brightness == Brightness.light
          ? ThemeData.light().textTheme
          : ThemeData.dark().textTheme,
    );
    return base.apply(
      bodyColor: brightness == Brightness.light ? MqColors.text : MqColors.canvas,
      displayColor: brightness == Brightness.light ? MqColors.text : MqColors.canvas,
    );
  }

  static ThemeData light() {
    final textTheme = _textTheme(Brightness.light);
    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.light,
      scaffoldBackgroundColor: MqColors.canvas,
      colorScheme: const ColorScheme.light(
        primary: MqColors.pine,
        onPrimary: MqColors.canvas,
        secondary: MqColors.emerald,
        onSecondary: MqColors.obsidian,
        surface: MqColors.canvas,
        onSurface: MqColors.text,
        error: Color(0xFFB91C1C),
      ),
      textTheme: textTheme,
      appBarTheme: AppBarTheme(
        backgroundColor: MqColors.pine,
        foregroundColor: MqColors.canvas,
        elevation: 0,
        centerTitle: true,
        titleTextStyle: textTheme.titleLarge?.copyWith(
          color: MqColors.canvas,
          fontWeight: FontWeight.w700,
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: Colors.white,
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        border: OutlineInputBorder(borderRadius: BorderRadius.circular(radius)),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(radius),
          borderSide: BorderSide(color: MqColors.text.withValues(alpha: 0.15)),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(radius),
          borderSide: const BorderSide(color: MqColors.emerald, width: 2),
        ),
        labelStyle: textTheme.bodyMedium?.copyWith(color: MqColors.textMuted),
      ),
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(
          backgroundColor: MqColors.emerald,
          foregroundColor: MqColors.obsidian,
          minimumSize: const Size.fromHeight(controlMinHeight),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(radius)),
          textStyle: textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w700),
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          foregroundColor: MqColors.pine,
          minimumSize: const Size.fromHeight(controlMinHeight),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(radius)),
          side: const BorderSide(color: MqColors.pine),
        ),
      ),
      cardTheme: CardThemeData(
        color: Colors.white,
        elevation: 0,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(radius)),
      ),
    );
  }

  static ThemeData dark() {
    final textTheme = _textTheme(Brightness.dark);
    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.dark,
      scaffoldBackgroundColor: MqColors.obsidian,
      colorScheme: const ColorScheme.dark(
        primary: MqColors.elevated,
        onPrimary: MqColors.canvas,
        secondary: MqColors.emerald,
        onSecondary: MqColors.obsidian,
        surface: MqColors.surface,
        onSurface: MqColors.canvas,
        error: Color(0xFFF87171),
      ),
      textTheme: textTheme,
      appBarTheme: AppBarTheme(
        backgroundColor: MqColors.surface,
        foregroundColor: MqColors.canvas,
        elevation: 0,
        centerTitle: true,
        titleTextStyle: textTheme.titleLarge?.copyWith(
          color: MqColors.canvas,
          fontWeight: FontWeight.w700,
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: MqColors.surface,
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        border: OutlineInputBorder(borderRadius: BorderRadius.circular(radius)),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(radius),
          borderSide: BorderSide(color: MqColors.canvas.withValues(alpha: 0.12)),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(radius),
          borderSide: const BorderSide(color: MqColors.emerald, width: 2),
        ),
        labelStyle: textTheme.bodyMedium?.copyWith(color: MqColors.steel),
      ),
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(
          backgroundColor: MqColors.emerald,
          foregroundColor: MqColors.obsidian,
          minimumSize: const Size.fromHeight(controlMinHeight),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(radius)),
          textStyle: textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w700),
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          foregroundColor: MqColors.canvas,
          minimumSize: const Size.fromHeight(controlMinHeight),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(radius)),
          side: BorderSide(color: MqColors.canvas.withValues(alpha: 0.2)),
        ),
      ),
      cardTheme: CardThemeData(
        color: MqColors.surface,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(radius),
          side: BorderSide(color: MqColors.canvas.withValues(alpha: 0.08)),
        ),
      ),
    );
  }
}