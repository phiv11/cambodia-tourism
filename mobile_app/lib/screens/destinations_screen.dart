import 'package:flutter/material.dart';
import '../models/destination.dart';
import '../services/api_service.dart';

class DestinationsScreen extends StatefulWidget {
  const DestinationsScreen({super.key});

  @override
  State<DestinationsScreen> createState() =>
      _DestinationsScreenState();
}

class _DestinationsScreenState
    extends State<DestinationsScreen> {
  late Future<List<Destination>> futureDestinations;

  bool isKhmer = true;

  @override
  void initState() {
    super.initState();
    futureDestinations = ApiService.getDestinations();
  }

  void reloadData() {
    setState(() {
      futureDestinations = ApiService.getDestinations();
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(
          isKhmer ? 'តំបន់ទេសចរណ៍' : 'Destinations',
        ),
        actions: [
          TextButton(
            onPressed: () {
              setState(() {
                isKhmer = !isKhmer;
              });
            },
            child: Text(
              isKhmer ? 'EN' : 'KH',
              style: const TextStyle(color: Colors.white),
            ),
          ),
        ],
      ),
      body: FutureBuilder<List<Destination>>(
        future: futureDestinations,
        builder: (context, snapshot) {
          if (snapshot.connectionState ==
              ConnectionState.waiting) {
            return const Center(
              child: CircularProgressIndicator(),
            );
          }

          if (snapshot.hasError) {
            return Center(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  const Text('មិនអាចទាញទិន្នន័យបាន'),
                  const SizedBox(height: 10),
                  Text('${snapshot.error}'),
                  ElevatedButton(
                    onPressed: reloadData,
                    child: const Text('ព្យាយាមម្ដងទៀត'),
                  ),
                ],
              ),
            );
          }

          final destinations = snapshot.data ?? [];

          if (destinations.isEmpty) {
            return const Center(
              child: Text('មិនទាន់មានតំបន់ទេសចរណ៍'),
            );
          }

          return RefreshIndicator(
            onRefresh: () async {
              reloadData();
              await futureDestinations;
            },
            child: ListView.builder(
              padding: const EdgeInsets.all(12),
              itemCount: destinations.length,
              itemBuilder: (context, index) {
                final item = destinations[index];

                final title = isKhmer
                    ? item.titleKm
                    : item.titleEn;

                final description = isKhmer
                    ? item.descriptionKm
                    : item.descriptionEn;

                return Card(
                  margin: const EdgeInsets.only(bottom: 16),
                  clipBehavior: Clip.antiAlias,
                  child: Column(
                    crossAxisAlignment:
                        CrossAxisAlignment.start,
                    children: [
                      if (item.image != null &&
                          item.image!.isNotEmpty)
                        Image.network(
                          item.image!,
                          height: 200,
                          width: double.infinity,
                          fit: BoxFit.cover,
                          errorBuilder:
                              (context, error, stackTrace) {
                            return Container(
                              height: 200,
                              color: Colors.grey.shade300,
                              child: const Center(
                                child: Icon(
                                  Icons.image_not_supported,
                                  size: 50,
                                ),
                              ),
                            );
                          },
                        ),
                      Padding(
                        padding: const EdgeInsets.all(16),
                        child: Column(
                          crossAxisAlignment:
                              CrossAxisAlignment.start,
                          children: [
                            Text(
                              title,
                              style: const TextStyle(
                                fontSize: 20,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                            const SizedBox(height: 8),
                            Text(description),
                            if (item.address != null &&
                                item.address!.isNotEmpty) ...[
                              const SizedBox(height: 8),
                              Row(
                                children: [
                                  const Icon(
                                    Icons.location_on,
                                    color: Colors.red,
                                  ),
                                  Expanded(
                                    child: Text(item.address!),
                                  ),
                                ],
                              ),
                            ],
                          ],
                        ),
                      ),
                    ],
                  ),
                );
              },
            ),
          );
        },
      ),
    );
  }
}