from models import Ingredient, ShoppingItem


def item_id(name: str, unit: str) -> str:
    return name.strip().lower() + "|" + (unit or "").strip().lower()


def add_items(existing: list[ShoppingItem], items: list[Ingredient]) -> list[ShoppingItem]:
    result = list(existing)
    for item in items:
        iid = item_id(item.name, item.unit)
        match = next((entry for entry in result if entry.id == iid), None)
        if match is not None:
            if match.quantity is not None and item.quantity is not None:
                match.quantity = round(match.quantity + item.quantity, 2)
        else:
            result.append(
                ShoppingItem(id=iid, name=item.name, quantity=item.quantity, unit=item.unit)
            )
    return result
