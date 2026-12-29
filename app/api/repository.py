import json
import re
import time
from pathlib import Path

import psycopg

import logic
import models
import seed

SCHEMA_SQL = Path(__file__).with_name("schema.sql").read_text()


def slugify(name: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")
    return slug or "recipe"


class InMemoryRepository:
    def __init__(self) -> None:
        self.recipes = {entry["id"]: models.Recipe(**entry) for entry in seed.RECIPES}
        self.items: dict[str, models.ShoppingItem] = {}

    def list_recipes(self) -> list[models.Recipe]:
        return list(self.recipes.values())

    def get_recipe(self, recipe_id: str) -> models.Recipe | None:
        return self.recipes.get(recipe_id)

    def create_recipe(self, data: models.RecipeCreate) -> models.Recipe:
        recipe = models.Recipe(id=slugify(data.name), **data.model_dump())
        self.recipes[recipe.id] = recipe
        return recipe

    def list_items(self) -> list[models.ShoppingItem]:
        return list(self.items.values())

    def add_ingredients(self, ingredients: list[models.Ingredient]) -> list[models.ShoppingItem]:
        merged = logic.add_items(self.list_items(), ingredients)
        self.items = {item.id: item for item in merged}
        return self.list_items()

    def set_checked(self, item_id: str, checked: bool) -> models.ShoppingItem | None:
        item = self.items.get(item_id)
        if item is None:
            return None
        item.checked = checked
        return item

    def delete_item(self, item_id: str) -> models.ShoppingItem | None:
        return self.items.pop(item_id, None)

    def clear_checked(self) -> None:
        self.items = {key: item for key, item in self.items.items() if not item.checked}

    def clear_all(self) -> None:
        self.items = {}


class PostgresRepository:
    def __init__(self, dsn: str) -> None:
        self.dsn = dsn
        for attempt in range(15):
            try:
                with psycopg.connect(self.dsn, autocommit=True) as conn:
                    conn.execute(SCHEMA_SQL)
                    row = conn.execute("SELECT COUNT(*) FROM recipes").fetchone()
                    if row and row[0] == 0:
                        self._seed(conn)
                return
            except psycopg.OperationalError:
                if attempt == 14:
                    raise
                time.sleep(1)

    def _seed(self, conn: psycopg.Connection) -> None:
        for entry in seed.RECIPES:
            conn.execute(
                "INSERT INTO recipes (id, name, category, image, description, servings, time_minutes, ingredients, steps)"
                " VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s) ON CONFLICT (id) DO NOTHING",
                (
                    entry["id"],
                    entry["name"],
                    entry["category"],
                    entry["image"],
                    entry["description"],
                    entry["servings"],
                    entry["time_minutes"],
                    json.dumps(entry["ingredients"]),
                    json.dumps(entry["steps"]),
                ),
            )

    def _connect(self) -> psycopg.Connection:
        return psycopg.connect(self.dsn, autocommit=True)

    def list_recipes(self) -> list[models.Recipe]:
        with self._connect() as conn:
            rows = conn.execute(
                "SELECT id, name, category, image, description, servings, time_minutes, ingredients, steps"
                " FROM recipes ORDER BY name"
            ).fetchall()
        return [self._row_to_recipe(row) for row in rows]

    def get_recipe(self, recipe_id: str) -> models.Recipe | None:
        with self._connect() as conn:
            row = conn.execute(
                "SELECT id, name, category, image, description, servings, time_minutes, ingredients, steps"
                " FROM recipes WHERE id = %s",
                (recipe_id,),
            ).fetchone()
        return self._row_to_recipe(row) if row else None

    @staticmethod
    def _row_to_recipe(row: tuple) -> models.Recipe:
        return models.Recipe(
            id=row[0],
            name=row[1],
            category=row[2],
            image=row[3],
            description=row[4],
            servings=row[5],
            time_minutes=row[6],
            ingredients=row[7],
            steps=row[8],
        )

    def create_recipe(self, data: models.RecipeCreate) -> models.Recipe:
        recipe = models.Recipe(id=slugify(data.name), **data.model_dump())
        with self._connect() as conn:
            conn.execute(
                "INSERT INTO recipes (id, name, category, image, description, servings, time_minutes, ingredients, steps)"
                " VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)"
                " ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name",
                (
                    recipe.id,
                    recipe.name,
                    recipe.category,
                    recipe.image,
                    recipe.description,
                    recipe.servings,
                    recipe.time_minutes,
                    json.dumps([item.model_dump() for item in recipe.ingredients]),
                    json.dumps(recipe.steps),
                ),
            )
        return recipe

    def list_items(self) -> list[models.ShoppingItem]:
        with self._connect() as conn:
            rows = conn.execute(
                "SELECT id, name, quantity, unit, checked FROM shopping_items ORDER BY name"
            ).fetchall()
        return [
            models.ShoppingItem(id=row[0], name=row[1], quantity=row[2], unit=row[3], checked=row[4])
            for row in rows
        ]

    def add_ingredients(self, ingredients: list[models.Ingredient]) -> list[models.ShoppingItem]:
        merged = logic.add_items(self.list_items(), ingredients)
        with self._connect() as conn:
            conn.execute("DELETE FROM shopping_items")
            for item in merged:
                conn.execute(
                    "INSERT INTO shopping_items (id, name, quantity, unit, checked)"
                    " VALUES (%s, %s, %s, %s, %s)",
                    (item.id, item.name, item.quantity, item.unit, item.checked),
                )
        return self.list_items()

    def set_checked(self, item_id: str, checked: bool) -> models.ShoppingItem | None:
        with self._connect() as conn:
            row = conn.execute(
                "UPDATE shopping_items SET checked = %s WHERE id = %s"
                " RETURNING id, name, quantity, unit, checked",
                (checked, item_id),
            ).fetchone()
        if row is None:
            return None
        return models.ShoppingItem(id=row[0], name=row[1], quantity=row[2], unit=row[3], checked=row[4])

    def delete_item(self, item_id: str) -> models.ShoppingItem | None:
        with self._connect() as conn:
            row = conn.execute(
                "DELETE FROM shopping_items WHERE id = %s"
                " RETURNING id, name, quantity, unit, checked",
                (item_id,),
            ).fetchone()
        if row is None:
            return None
        return models.ShoppingItem(id=row[0], name=row[1], quantity=row[2], unit=row[3], checked=row[4])

    def clear_checked(self) -> None:
        with self._connect() as conn:
            conn.execute("DELETE FROM shopping_items WHERE checked")

    def clear_all(self) -> None:
        with self._connect() as conn:
            conn.execute("DELETE FROM shopping_items")
