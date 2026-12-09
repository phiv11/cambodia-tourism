import 'dart:convert';
import 'package:http/http.dart' as http;
import '../models/destination.dart';

class ApiService {
  // Android Emulator ប្រើ 10.0.2.2 ជំនួស localhost
  static const String baseUrl = 'http://10.0.2.2:8000/api';

  static Future<List<Destination>> getDestinations() async {
    final url = Uri.parse('$baseUrl/destinations');

    final response = await http.get(
      url,
      headers: {
        'Accept': 'application/json',
      },
    );

    if (response.statusCode == 200) {
      final decoded = jsonDecode(response.body);

      // Laravel paginate response: { data: [ ... ] }
      final List items = decoded['data'] is List
          ? decoded['data']
          : decoded is List
              ? decoded
              : [];

      return items
          .map((item) => Destination.fromJson(item))
          .toList();
    }

    throw Exception(
      'Failed to load destinations: ${response.statusCode}',
    );
  }
}