// Basic smoke test for the Cambodia Tourism app.

import 'package:flutter_test/flutter_test.dart';

import 'package:mobile_app/app.dart';

void main() {
  testWidgets('App renders without error', (WidgetTester tester) async {
    await tester.pumpWidget(const CambodiaTourismApp());
    expect(find.byType(CambodiaTourismApp), findsOneWidget);
  });
}
