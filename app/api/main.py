import os

from fastapi import FastAPI, HTTPException, Response

import models
import repository


def create_app(repo=None) -> FastAPI:
    app = FastAPI(title="Family Cookbook API")
    if repo is not None:
        app.state.repo = repo
    elif os.environ.get("DATABASE_URL"):
        app.state.repo = repository.PostgresRepository(os.environ["DATABASE_URL"])
    else:
        app.state.repo = repository.InMemoryRepository()

    @app.get("/api/health")
    def health() -> dict:
        return {"status": "ok"}

    @app.get("/api/recipes")
    def list_recipes() -> list[models.Recipe]:
        return app.state.repo.list_recipes()

    @app.get("/api/recipes/{recipe_id}")
    def get_recipe(recipe_id: str) -> models.Recipe:
        recipe = app.state.repo.get_recipe(recipe_id)
        if recipe is None:
            raise HTTPException(status_code=404, detail="Recipe not found")
        return recipe

    @app.post("/api/recipes", status_code=201)
    def create_recipe(data: models.RecipeCreate) -> models.Recipe:
        return app.state.repo.create_recipe(data)

    @app.get("/api/shopping-list")
    def get_shopping_list() -> list[models.ShoppingItem]:
        return app.state.repo.list_items()

    @app.post("/api/shopping-list/from-recipe/{recipe_id}")
    def add_recipe_to_list(recipe_id: str) -> list[models.ShoppingItem]:
        recipe = app.state.repo.get_recipe(recipe_id)
        if recipe is None:
            raise HTTPException(status_code=404, detail="Recipe not found")
        return app.state.repo.add_ingredients(recipe.ingredients)

    @app.patch("/api/shopping-list/{item_id}")
    def set_checked(item_id: str, update: models.CheckedUpdate) -> models.ShoppingItem:
        item = app.state.repo.set_checked(item_id, update.checked)
        if item is None:
            raise HTTPException(status_code=404, detail="Item not found")
        return item

    @app.delete("/api/shopping-list/{item_id}", status_code=204)
    def delete_item(item_id: str) -> Response:
        if app.state.repo.delete_item(item_id) is None:
            raise HTTPException(status_code=404, detail="Item not found")
        return Response(status_code=204)

    @app.post("/api/shopping-list/clear-checked")
    def clear_checked() -> list[models.ShoppingItem]:
        app.state.repo.clear_checked()
        return app.state.repo.list_items()

    @app.delete("/api/shopping-list", status_code=204)
    def clear_all() -> Response:
        app.state.repo.clear_all()
        return Response(status_code=204)

    return app


app = create_app()
