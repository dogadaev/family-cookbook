# Family Cookbook API

FastAPI backend for the family cookbook: recipes and a shared shopping list.
Same domain rules as the static demo in `../docs`.

## Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Health check |
| GET | `/api/recipes` | List all recipes |
| GET | `/api/recipes/{id}` | One recipe with ingredients and steps |
| POST | `/api/recipes` | Create a recipe (id is slugified from the name) |
| GET | `/api/shopping-list` | List shopping items |
| POST | `/api/shopping-list/from-recipe/{id}` | Add a recipe's ingredients, merging duplicates |
| PATCH | `/api/shopping-list/{item_id}` | Set `checked` on an item (`{"checked": true}`) |
| DELETE | `/api/shopping-list/{item_id}` | Remove an item |
| POST | `/api/shopping-list/clear-checked` | Remove all checked items |
| DELETE | `/api/shopping-list` | Empty the list |

Item ids are `name|unit`, lowercased and trimmed, so clients can construct them
deterministically. Product names containing `/` are not supported in ids.

## Storage

- `repository.InMemoryRepository` — used when `DATABASE_URL` is unset; seeded with
  the sample recipes from `seed.py`. Handy for development and tests.
- `repository.PostgresRepository` — used when `DATABASE_URL` is set. Creates the
  schema from `schema.sql` on startup and seeds it when empty. Recipes store
  ingredients and steps as JSONB; shopping items are rows in `shopping_items`.

## Run

```bash
docker compose up --build          # from the app/ directory: API + Postgres 17
```

or directly:

```bash
pip install -r requirements-dev.txt
uvicorn main:app --reload          # in-memory
DATABASE_URL=postgresql://user:pass@host:5432/cookbook uvicorn main:app
```

## Tests

```bash
python3 -m unittest test_logic test_api
```

`test_api.py` runs against the in-memory repository via FastAPI's `TestClient`;
the Postgres implementation is exercised through `docker compose`.

## Deploying later

- Self-host: the `Dockerfile` here plus any Postgres 17 works as-is.
- Mistral Studio managed app: generate the app shell with `mistral init --preset app`,
  move this API into its `fastapi` capability, push to GitHub and run `mistral deploy`.
  Managed apps require pay-as-you-go or Enterprise on the organization plan.
