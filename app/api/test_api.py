import unittest

from fastapi.testclient import TestClient

import logic
import repository
from main import create_app


class ApiTests(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(create_app(repository.InMemoryRepository()))

    def test_health(self):
        response = self.client.get("/api/health")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"status": "ok"})

    def test_lists_seeded_recipes(self):
        response = self.client.get("/api/recipes")
        self.assertEqual(response.status_code, 200)
        names = [recipe["name"] for recipe in response.json()]
        self.assertIn("Borscht", names)
        self.assertEqual(len(names), 5)

    def test_recipes_have_category_and_image(self):
        response = self.client.get("/api/recipes")
        for recipe in response.json():
            self.assertTrue(recipe["category"], recipe["id"])
            self.assertTrue(recipe["image"].startswith("img/"), recipe["id"])

    def test_get_unknown_recipe_returns_404(self):
        self.assertEqual(self.client.get("/api/recipes/nope").status_code, 404)

    def test_create_recipe(self):
        response = self.client.post(
            "/api/recipes",
            json={
                "name": "Banosh",
                "ingredients": [{"name": "Cornmeal", "quantity": 200, "unit": "g"}],
                "steps": ["Cook slowly."],
            },
        )
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json()["id"], "banosh")
        self.assertEqual(self.client.get("/api/recipes/banosh").status_code, 200)

    def test_add_recipe_to_list_merges_duplicates(self):
        first = self.client.post("/api/shopping-list/from-recipe/borscht")
        self.assertEqual(first.status_code, 200)
        self.assertEqual(len(first.json()), 9)

        second = self.client.post("/api/shopping-list/from-recipe/borscht")
        self.assertEqual(len(second.json()), 9)
        beef = next(item for item in second.json() if item["name"] == "Beef")
        self.assertEqual(beef["quantity"], 1000)

    def test_add_recipe_to_list_unknown_recipe_returns_404(self):
        self.assertEqual(
            self.client.post("/api/shopping-list/from-recipe/nope").status_code, 404
        )

    def test_adding_two_recipes_merges_shared_products(self):
        self.client.post("/api/shopping-list/from-recipe/borscht")
        response = self.client.post("/api/shopping-list/from-recipe/varenyky")
        items = response.json()
        onion = next(item for item in items if item["name"] == "Onion")
        self.assertEqual(onion["quantity"], 3)
        potatoes = [item for item in items if item["name"] == "Potatoes"]
        self.assertEqual(len(potatoes), 2)

    def test_check_and_clear_checked(self):
        items = self.client.post("/api/shopping-list/from-recipe/syrniki").json()
        target = items[0]["id"]

        response = self.client.patch(
            f"/api/shopping-list/{target}", json={"checked": True}
        )
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.json()["checked"])

        remaining = self.client.post("/api/shopping-list/clear-checked").json()
        self.assertEqual(len(remaining), len(items) - 1)
        self.assertNotIn(target, [item["id"] for item in remaining])

    def test_patch_unknown_item_returns_404(self):
        response = self.client.patch(
            "/api/shopping-list/unknown", json={"checked": True}
        )
        self.assertEqual(response.status_code, 404)

    def test_delete_item(self):
        items = self.client.post("/api/shopping-list/from-recipe/syrniki").json()
        target = items[0]["id"]
        self.assertEqual(
            self.client.delete(f"/api/shopping-list/{target}").status_code, 204
        )
        self.assertEqual(
            self.client.delete(f"/api/shopping-list/{target}").status_code, 404
        )

    def test_clear_all(self):
        self.client.post("/api/shopping-list/from-recipe/syrniki")
        self.assertEqual(self.client.delete("/api/shopping-list").status_code, 204)
        self.assertEqual(self.client.get("/api/shopping-list").json(), [])

    def test_item_ids_match_logic(self):
        items = self.client.post("/api/shopping-list/from-recipe/borscht").json()
        for item in items:
            self.assertEqual(item["id"], logic.item_id(item["name"], item["unit"]))


if __name__ == "__main__":
    unittest.main()
