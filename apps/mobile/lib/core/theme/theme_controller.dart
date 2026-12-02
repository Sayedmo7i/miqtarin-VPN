import 'package:flutter/material.dart';

/// Shared runtime theme-mode controller (defaults to system preference).
class ThemeController extends ValueNotifier<ThemeMode> {
  ThemeController([super.initialMode = ThemeMode.system]);

  void toggle(Brightness currentBrightness) {
    value = currentBrightness == Brightness.dark
        ? ThemeMode.light
        : ThemeMode.dark;
  }
}
