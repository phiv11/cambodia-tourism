class Destination {
  final int id;
  final String titleKm;
  final String titleEn;
  final String descriptionKm;
  final String descriptionEn;
  final String? image;
  final String? address;

  Destination({
    required this.id,
    required this.titleKm,
    required this.titleEn,
    required this.descriptionKm,
    required this.descriptionEn,
    this.image,
    this.address,
  });

  factory Destination.fromJson(Map<String, dynamic> json) {
    return Destination(
      id: json['id'] ?? 0,
      titleKm: json['title_km'] ?? '',
      titleEn: json['title_en'] ?? '',
      descriptionKm: json['description_km'] ?? '',
      descriptionEn: json['description_en'] ?? '',
      image: json['image'],
      address: json['address'],
    );
  }
}