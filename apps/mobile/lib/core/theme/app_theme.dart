import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

import 'mq_colors.dart';

abstract final class AppTheme {
  static const double controlMinHeight = 48;
  static const double radius = 8;
  static const double cardRadius = 12;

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
        scrolledUnderElevation: 1,
        centerTitle: true,
        titleTextStyle: textTheme.titleLarge?.copyWith(
          color: MqColors.canvas,
          fontWeight: FontWeight.w700,
        ),
      ),
      navigationBarTheme: NavigationBarThemeData(
        backgroundColor: Colors.white,
        surfaceTintColor: Colors.transparent,
        indicatorColor: MqColors.emerald.withValues(alpha: 0.2),
        elevation: 0,
        height: 70,
        labelTextStyle: WidgetStateProperty.resolveWith((states) {
          final selected = states.contains(WidgetState.selected);
          return textTheme.labelMedium?.copyWith(
            fontWeight: selected ? FontWeight.w700 : FontWeight.w600,
            color: selected ? MqColors.pine : MqColors.textMuted,
          );
        }),
        iconTheme: WidgetStateProperty.resolveWith((states) {
          final selected = states.contains(WidgetState.selected);
          return IconThemeData(
            color: selected ? MqColors.pine : MqColors.textMuted,
          );
        }),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: Colors.white,
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        border: OutlineInputBorder(borderRadius: BorderRadius.circular(radius)),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(radius),
          borderSide: BorderSide(color: MqColors.text.withValues(alpha: 0.16)),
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
          side: BorderSide(color: MqColors.pine.withValues(alpha: 0.45)),
          textStyle: textTheme.titleSmall?.copyWith(fontWeight: FontWeight.w700),
        ),
      ),
      segmentedButtonTheme: SegmentedButtonThemeData(
        style: ButtonStyle(
          minimumSize: const WidgetStatePropertyAll(Size(0, controlMinHeight)),
          shape: WidgetStatePropertyAll(
            RoundedRectangleBorder(borderRadius: BorderRadius.circular(radius)),
          ),
          backgroundColor: WidgetStateProperty.resolveWith((states) {
            if (states.contains(WidgetState.selected)) {
              return MqColors.pine;
            }
            return Colors.white;
          }),
          foregroundColor: WidgetStateProperty.resolveWith((states) {
            if (states.contains(WidgetState.selected)) {
              return MqColors.canvas;
            }
            return MqColors.text;
          }),
        ),
      ),
      snackBarTheme: SnackBarThemeData(
        behavior: SnackBarBehavior.floating,
        backgroundColor: MqColors.obsidian,
        contentTextStyle: textTheme.bodyMedium?.copyWith(
          color: MqColors.canvas,
          fontWeight: FontWeight.w600,
        ),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(radius)),
      ),
      dialogTheme: DialogThemeData(
        backgroundColor: Colors.white,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(cardRadius)),
      ),
      cardTheme: CardThemeData(
        color: Colors.white,
        elevation: 0,
        margin: EdgeInsets.zero,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(cardRadius),
          side: BorderSide(color: MqColors.cardBorder(false)),
        ),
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
        scrolledUnderElevation: 1,
        centerTitle: true,
        titleTextStyle: textTheme.titleLarge?.copyWith(
          color: MqColors.canvas,
          fontWeight: FontWeight.w700,
        ),
      ),
      navigationBarTheme: NavigationBarThemeData(
        backgroundColor: MqColors.surface,
        surfaceTintColor: Colors.transparent,
        indicatorColor: MqColors.emerald.withValues(alpha: 0.22),
        elevation: 0,
        height: 70,
        labelTextStyle: WidgetStateProperty.resolveWith((states) {
          final selected = states.contains(WidgetState.selected);
          return textTheme.labelMedium?.copyWith(
            fontWeight: selected ? FontWeight.w700 : FontWeight.w600,
            color: selected ? MqColors.emerald : MqColors.steel,
          );
        }),
        iconTheme: WidgetStateProperty.resolveWith((states) {
          final selected = states.contains(WidgetState.selected);
          return IconThemeData(
            color: selected ? MqColors.emerald : MqColors.steel,
          );
        }),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: MqColors.surface,
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        border: OutlineInputBorder(borderRadius: BorderRadius.circular(radius)),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(radius),
          borderSide: BorderSide(color: MqColors.canvas.withValues(alpha: 0.14)),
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
          side: BorderSide(color: MqColors.canvas.withValues(alpha: 0.24)),
          textStyle: textTheme.titleSmall?.copyWith(fontWeight: FontWeight.w700),
        ),
      ),
      segmentedButtonTheme: SegmentedButtonThemeData(
        style: ButtonStyle(
          minimumSize: const WidgetStatePropertyAll(Size(0, controlMinHeight)),
          shape: WidgetStatePropertyAll(
            RoundedRectangleBorder(borderRadius: BorderRadius.circular(radius)),
          ),
          backgroundColor: WidgetStateProperty.resolveWith((states) {
            if (states.contains(WidgetState.selected)) {
              return MqColors.emerald;
            }
            return MqColors.elevated;
          }),
          foregroundColor: WidgetStateProperty.resolveWith((states) {
            if (states.contains(WidgetState.selected)) {
              return MqColors.obsidian;
            }
            return MqColors.canvas;
          }),
        ),
      ),
      snackBarTheme: SnackBarThemeData(
        behavior: SnackBarBehavior.floating,
        backgroundColor: MqColors.elevated,
        contentTextStyle: textTheme.bodyMedium?.copyWith(
          color: MqColors.canvas,
          fontWeight: FontWeight.w600,
        ),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(radius),
          side: BorderSide(color: MqColors.emerald.withValues(alpha: 0.3)),
        ),
      ),
      dialogTheme: DialogThemeData(
        backgroundColor: MqColors.surface,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(cardRadius)),
      ),
      cardTheme: CardThemeData(
        color: MqColors.surface,
        elevation: 0,
        margin: EdgeInsets.zero,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(cardRadius),
          side: BorderSide(color: MqColors.cardBorder(true)),
        ),
      ),
    );
  }
}