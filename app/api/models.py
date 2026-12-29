from pydantic import BaseModel, Field


class Ingredient(BaseModel):
    name: str
    quantity: float | None = None
    unit: str = ""


class Recipe(BaseModel):
    id: str
    name: str
    category: str = ""
    image: str = ""
    description: str = ""
    servings: int = 1
    time_minutes: int = 0
    ingredients: list[Ingredient] = Field(default_factory=list)
    steps: list[str] = Field(default_factory=list)


class RecipeCreate(BaseModel):
    name: str
    category: str = ""
    image: str = ""
    description: str = ""
    servings: int = 1
    time_minutes: int = 0
    ingredients: list[Ingredient] = Field(default_factory=list)
    steps: list[str] = Field(default_factory=list)


class ShoppingItem(BaseModel):
    id: str
    name: str
    quantity: float | None = None
    unit: str = ""
    checked: bool = False


class CheckedUpdate(BaseModel):
    checked: bool
