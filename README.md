# Family Cookbook

Proof of concept for a cookbook → menu → shopping-list service for dogadaev.org.
Pick a meal from the family menu, read the full recipe, and add its ingredients
to a shopping list with one tap. Duplicate products are merged (2 onions + 1 onion
= 3 onions); the same product in different units stays on separate rows.

## What's inside

| Path | What it is |
| --- | --- |
| `docs/` | Clickable static demo: menu grouped by categories (Soups, Main dishes, Salads, Breakfast), photo cards, one static page per recipe, shopping list. Data lives in the browser's localStorage. Published with GitHub Pages. |
| `app/` | Real full-stack scaffold: FastAPI API + Postgres 17, same domain logic, ready to deploy. |
| `scripts/build.mjs` | Generates `docs/index.html` and `docs/recipe-<id>.html` from `docs/js/data.js`. Run `node scripts/build.mjs` after editing recipes. |
| `tests/` | Node tests for the demo's shopping-list logic and the generated pages. |
| `app/api/test_*.py` | Python tests for the API and its logic. |

The demo recipes are synthetic sample data, safe for a public site. Photos are
freely licensed images from Wikimedia Commons — see `docs/img/ATTRIBUTION.md` for credits.

## Run the clickable demo locally

```bash
python3 -m http.server 8080 --directory docs
# open http://localhost:8080
```

## Publish the demo on GitHub Pages

1. Repo **Settings → Pages → Build and deployment**.
2. Source: **Deploy from a branch**; branch `main`, folder `/docs`.
3. The demo is then served at `https://dogadaev.github.io/family-cookbook/`.

Embed it on dogadaev.org with:

```html
<iframe src="https://dogadaev.github.io/family-cookbook/"
        title="Family Cookbook"
        style="width:100%;height:800px;border:0;border-radius:8px;"></iframe>
```

Limitations of the demo: data is per-browser (not shared between family members)
and disappears when browser data is cleared. Real sharing comes from the deployed app.

## Run the API scaffold

With Docker (API + Postgres 17, seeded with the same sample recipes):

```bash
cd app
docker compose up --build
# Swagger UI: http://localhost:8000/docs
```

Without Docker (in-memory storage, no Postgres needed):

```bash
pip install -r app/api/requirements-dev.txt
cd app/api
uvicorn main:app --reload
```

`DATABASE_URL` selects the storage: set → Postgres, unset → in-memory.
See `app/README.md` for the endpoint list.

## Tests

```bash
node --test tests/*.test.cjs                 # demo logic (10 tests)
cd app/api && python3 -m unittest test_logic test_api   # API (19 tests)
```

## Roadmap

- **AI recipe import** (planned next): paste recipe text, a model structures it into
  ingredients and steps. Automated evaluations require an Enterprise plan, so quality
  checks for this feature will be a manual test-case list.
- **Real shared shopping list**: deploy the `app/` scaffold. Mistral Studio managed
  app hosting requires pay-as-you-go on the current Pro plan; self-hosting on a VPS
  works with the included `Dockerfile` and `docker-compose.yml`.
- **Family accounts** and a **weekly meal planner** that builds the list from the week's menu.
