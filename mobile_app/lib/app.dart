import 'package:flutter/material.dart';
import 'core/theme/app_theme.dart';
import 'screens/main_shell.dart';

class CambodiaTourismApp extends StatelessWidget {
  const CambodiaTourismApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      title: 'Cambodia Tourism',
      theme: AppTheme.lightTheme,
      home: const MainShell(),
    );
  }
}
