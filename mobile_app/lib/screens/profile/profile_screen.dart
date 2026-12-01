import 'package:flutter/material.dart';
import '../../core/theme/app_theme.dart';

class ProfileScreen extends StatelessWidget {
  const ProfileScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('My Profile'),
      ),
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          children: [
            const SizedBox(height: 25),
            const CircleAvatar(
              radius: 55,
              backgroundColor: AppTheme.primaryGreen,
              child: Icon(
                Icons.person,
                color: Colors.white,
                size: 65,
              ),
            ),
            const SizedBox(height: 15),
            const Text(
              'Tourist User',
              style: TextStyle(
                fontSize: 22,
                fontWeight: FontWeight.bold,
              ),
            ),
            const Text(
              'user@example.com',
              style: TextStyle(color: Colors.grey),
            ),
            const SizedBox(height: 30),
            profileItem(Icons.person_outline, 'Edit Profile'),
            profileItem(Icons.language, 'Language'),
            profileItem(Icons.settings_outlined, 'Settings'),
            profileItem(Icons.help_outline, 'Help & Support'),
            profileItem(Icons.logout, 'Logout'),
          ],
        ),
      ),
    );
  }

  Widget profileItem(IconData icon, String title) {
    return Card(
      child: ListTile(
        leading: Icon(icon, color: AppTheme.primaryGreen),
        title: Text(title),
        trailing: const Icon(Icons.arrow_forward_ios, size: 16),
        onTap: () {},
      ),
    );
  }
}