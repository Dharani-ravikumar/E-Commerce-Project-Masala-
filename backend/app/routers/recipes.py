
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.db.session import get_db
from app.core.dependencies import get_current_admin

from app.models.entities import Recipe, Product

from app.schemas.dtos import (
    RecipeCreate,
    RecipeUpdate,
    RecipeOut,
)


router = APIRouter(tags=["Recipes"])


# =========================================================
# RECIPE RESPONSE HELPER
# =========================================================

def recipe_response(recipe: Recipe, db: Session):
    """
    Fetch the actual related products using product_ids
    and include their complete details in the recipe response.
    """

    recipe_data = RecipeOut.model_validate(recipe).model_dump()

    related_products = []

    product_ids = recipe.product_ids or []

    if product_ids:
        valid_ids = []

        for product_id in product_ids:
            try:
                valid_ids.append(UUID(str(product_id)))
            except (ValueError, TypeError):
                continue

        if valid_ids:
            products = db.query(Product).filter(
                Product.id.in_(valid_ids),
                Product.is_active.is_(True)
            ).all()

            # Preserve the order selected in the admin panel.
            product_map = {
                str(product.id): product
                for product in products
            }

            for product_id in product_ids:
                product = product_map.get(str(product_id))

                if not product:
                    continue

                related_products.append({
                    "id": product.id,
                    "name": product.name,
                    "slug": product.slug,
                    "price": product.price,
                    "mrp": product.mrp,
                    "weight": product.weight,
                    "image_url": product.image_url,
                    "stock_quantity": product.stock_quantity,

                    # Product spice and bestseller details
                    "spice_level": product.spice_level,
                    "is_bestseller": product.is_bestseller,
                })

    recipe_data["related_products"] = related_products

    return recipe_data


# =========================================================
# PUBLIC RECIPE APIs
# =========================================================

# GET /api/recipes
@router.get("/recipes", response_model=list[RecipeOut])
def get_recipes(
    category: str | None = Query(default=None),
    search: str | None = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(Recipe).filter(
        Recipe.is_active.is_(True)
    )

    if category:
        query = query.filter(
            Recipe.category == category
        )

    if search:
        search_term = f"%{search.strip()}%"

        query = query.filter(
            Recipe.title.ilike(search_term)
        )

    recipes = query.order_by(
        Recipe.created_at.desc()
    ).all()

    return [
        recipe_response(recipe, db)
        for recipe in recipes
    ]


# GET /api/recipes/{slug}
@router.get("/recipes/{slug}", response_model=RecipeOut)
def get_recipe(
    slug: str,
    db: Session = Depends(get_db),
):
    recipe = db.query(Recipe).filter(
        Recipe.slug == slug,
        Recipe.is_active.is_(True)
    ).first()

    if not recipe:
        raise HTTPException(
            status_code=404,
            detail="Recipe not found"
        )

    return recipe_response(recipe, db)


# =========================================================
# ADMIN RECIPE APIs
# =========================================================

# GET /api/admin/recipes
@router.get(
    "/admin/recipes",
    response_model=list[RecipeOut]
)
def get_admin_recipes(
    db: Session = Depends(get_db),
    _: object = Depends(get_current_admin),
):
    recipes = db.query(Recipe).order_by(
        Recipe.created_at.desc()
    ).all()

    return [
        recipe_response(recipe, db)
        for recipe in recipes
    ]


# POST /api/admin/recipes
@router.post(
    "/admin/recipes",
    response_model=RecipeOut,
    status_code=201
)
def create_recipe(
    recipe_data: RecipeCreate,
    db: Session = Depends(get_db),
    _: object = Depends(get_current_admin),
):
    existing_recipe = db.query(Recipe).filter(
        Recipe.slug == recipe_data.slug
    ).first()

    if existing_recipe:
        raise HTTPException(
            status_code=409,
            detail="A recipe with this slug already exists"
        )

    # Validate related product IDs.
    for product_id in recipe_data.product_ids:
        try:
            parsed_id = UUID(product_id)
        except ValueError:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid product ID: {product_id}"
            )

        product = db.query(Product).filter(
            Product.id == parsed_id
        ).first()

        if not product:
            raise HTTPException(
                status_code=404,
                detail=f"Related product not found: {product_id}"
            )

    recipe = Recipe(
        **recipe_data.model_dump()
    )

    try:
        db.add(recipe)
        db.commit()
        db.refresh(recipe)

        return recipe_response(recipe, db)

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Recipe could not be created because of duplicate data"
        )


# PUT /api/admin/recipes/{recipe_id}
@router.put(
    "/admin/recipes/{recipe_id}",
    response_model=RecipeOut
)
def update_recipe(
    recipe_id: UUID,
    recipe_data: RecipeUpdate,
    db: Session = Depends(get_db),
    _: object = Depends(get_current_admin),
):
    recipe = db.query(Recipe).filter(
        Recipe.id == recipe_id
    ).first()

    if not recipe:
        raise HTTPException(
            status_code=404,
            detail="Recipe not found"
        )

    update_data = recipe_data.model_dump(
        exclude_unset=True
    )

    if "slug" in update_data and update_data["slug"]:
        existing_recipe = db.query(Recipe).filter(
            Recipe.slug == update_data["slug"],
            Recipe.id != recipe_id
        ).first()

        if existing_recipe:
            raise HTTPException(
                status_code=409,
                detail="Another recipe already uses this slug"
            )

    if "product_ids" in update_data:
        for product_id in update_data["product_ids"] or []:
            try:
                parsed_id = UUID(product_id)
            except ValueError:
                raise HTTPException(
                    status_code=400,
                    detail=f"Invalid product ID: {product_id}"
                )

            product = db.query(Product).filter(
                Product.id == parsed_id
            ).first()

            if not product:
                raise HTTPException(
                    status_code=404,
                    detail=f"Related product not found: {product_id}"
                )

    for field, value in update_data.items():
        setattr(recipe, field, value)

    try:
        db.commit()
        db.refresh(recipe)

        return recipe_response(recipe, db)

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Recipe could not be updated because of duplicate data"
        )


# =========================================================
# DELETE RECIPE
# =========================================================

# DELETE /api/admin/recipes/{recipe_id}
@router.delete("/admin/recipes/{recipe_id}")
def delete_recipe(
    recipe_id: UUID,
    db: Session = Depends(get_db),
    _: object = Depends(get_current_admin),
):
    recipe = db.query(Recipe).filter(
        Recipe.id == recipe_id
    ).first()

    if not recipe:
        raise HTTPException(
            status_code=404,
            detail="Recipe not found"
        )

    db.delete(recipe)
    db.commit()

    return {
        "message": "Recipe deleted successfully",
        "id": str(recipe_id)
    }
