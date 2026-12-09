import 'package:flutter/material.dart';
import 'screens/destinations_screen.dart';

void main() {
  runApp(const CambodiaTourismApp());
}

class CambodiaTourismApp extends StatelessWidget {
  const CambodiaTourismApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      title: 'Cambodia Tourism',
      theme: ThemeData(
        primarySwatch: Colors.teal,
        useMaterial3: true,
      ),
      home: const DestinationsScreen(),
    );
  }
}