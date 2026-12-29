import unittest

import logic
import models


def ingredient(name, quantity, unit):
    return models.Ingredient(name=name, quantity=quantity, unit=unit)


class ItemIdTests(unittest.TestCase):
    def test_normalizes_case_and_whitespace(self):
        self.assertEqual(logic.item_id(" Onion ", "PCS"), logic.item_id("onion", "pcs"))

    def test_is_deterministic_and_lowercase(self):
        self.assertEqual(logic.item_id("Tomato paste", "TBSP"), "tomato paste|tbsp")
        self.assertEqual(logic.item_id("tomato paste", "tbsp"), "tomato paste|tbsp")


class AddItemsTests(unittest.TestCase):
    def test_adds_new_items_unchecked(self):
        result = logic.add_items([], [ingredient("Onion", 1, "pcs")])
        self.assertEqual(len(result), 1)
        self.assertFalse(result[0].checked)
        self.assertEqual(result[0].quantity, 1)

    def test_merges_same_product_and_unit(self):
        existing = logic.add_items([], [ingredient("Onion", 1, "pcs")])
        result = logic.add_items(existing, [ingredient("onion", 2, "pcs")])
        self.assertEqual(len(result), 1)
        self.assertEqual(result[0].quantity, 3)

    def test_keeps_different_units_separate(self):
        existing = logic.add_items([], [ingredient("Potatoes", 4, "pcs")])
        result = logic.add_items(existing, [ingredient("Potatoes", 1, "kg")])
        self.assertEqual(len(result), 2)

    def test_preserves_checked_state_when_merging(self):
        existing = logic.add_items([], [ingredient("Onion", 1, "pcs")])
        existing[0].checked = True
        result = logic.add_items(existing, [ingredient("Onion", 2, "pcs")])
        self.assertTrue(result[0].checked)
        self.assertEqual(result[0].quantity, 3)

    def test_does_not_mutate_the_input_list(self):
        existing = logic.add_items([], [ingredient("Onion", 1, "pcs")])
        result = logic.add_items(existing, [ingredient("Butter", 100, "g")])
        self.assertEqual(len(existing), 1)
        self.assertEqual(len(result), 2)


if __name__ == "__main__":
    unittest.main()
