class Destination {
  final int id;
  final String name;
  final String province;
  final String description;
  final String image;
  final String category;

  const Destination({
    required this.id,
    required this.name,
    required this.province,
    required this.description,
    required this.image,
    required this.category,
  });
}

const List<Destination> destinations = [
  Destination(
    id: 1,
    name: 'Angkor Wat',
    province: 'Siem Reap',
    category: 'Temple',
    description:
        'ប្រាសាទអង្គរវត្ត ជាសម្បត្តិបេតិកភណ្ឌពិភពលោក និងជានិមិត្តរូបនៃប្រទេសកម្ពុជា។',
    image:
        'https://images.unsplash.com/photo-1604999333679-b86d54738315?w=800',
  ),
  Destination(
    id: 2,
    name: 'Koh Rong',
    province: 'Preah Sihanouk',
    category: 'Beach',
    description:
        'កោះរ៉ុងមានឆ្នេរខ្សាច់សស្អាត ទឹកសមុទ្រថ្លា និងទេសភាពធម្មជាតិដ៏ស្រស់ស្អាត។',
    image:
        'https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?w=800',
  ),
  Destination(
    id: 3,
    name: 'Bokor Mountain',
    province: 'Kampot',
    category: 'Mountain',
    description:
        'ភ្នំបូកគោមានអាកាសធាតុត្រជាក់ ទេសភាពព្រៃភ្នំ និងកន្លែងទស្សនាជាច្រើន។',
    image:
        'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800',
  ),
  Destination(
    id: 4,
    name: 'Royal Palace',
    province: 'Phnom Penh',
    category: 'Culture',
    description:
        'ព្រះបរមរាជវាំងជាទីតាំងប្រវត្តិសាស្ត្រដ៏សំខាន់នៅរាជធានីភ្នំពេញ។',
    image:
        'https://images.unsplash.com/photo-1539650116574-75c0c6d73f6e?w=800',
  ),
];
