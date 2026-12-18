
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from uuid import UUID

from app.db.session import get_db
from app.models.entities import Category, Product
from app.schemas.dtos import (
    CategoryCreate,
    CategoryOut,
    ProductCreate,
    ProductOut,
)
from app.core.dependencies import get_current_admin

router = APIRouter(tags=["Catalog"])


# ---------------- CATEGORIES ----------------

@router.get("/categories", response_model=list[CategoryOut])
def list_categories(db: Session = Depends(get_db)):
    return db.query(Category).order_by(Category.name).all()


@router.post("/categories", response_model=CategoryOut)
def create_category(
    payload: CategoryCreate,
    db: Session = Depends(get_db),
    _: object = Depends(get_current_admin),
):
    row = Category(**payload.model_dump())

    db.add(row)
    db.commit()
    db.refresh(row)

    return row


# ---------------- CUSTOMER PRODUCTS ----------------

# Customers can see ACTIVE products only.

@router.get("/products", response_model=list[ProductOut])
def list_products(
    category: str | None = None,
    search: str | None = None,
    db: Session = Depends(get_db),
):
    query = db.query(Product).filter(
        Product.is_active.is_(True)
    )

    if category:
        query = query.join(Category).filter(
            Category.slug == category
        )

    if search:
        query = query.filter(
            Product.name.ilike(f"%{search}%")
        )

    return query.order_by(
        Product.is_bestseller.desc(),
        Product.created_at.desc()
    ).all()


@router.get("/products/{product_id}", response_model=ProductOut)
def get_product(
    product_id: UUID,
    db: Session = Depends(get_db),
):
    row = db.query(Product).filter(
        Product.id == product_id,
        Product.is_active.is_(True)
    ).first()

    if not row:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    return row


# ---------------- ADMIN PRODUCTS ----------------

# Admin can see ACTIVE and INACTIVE products.

@router.get(
    "/admin/products",
    response_model=list[ProductOut]
)
def get_admin_products(
    db: Session = Depends(get_db),
    _: object = Depends(get_current_admin),
):
    return db.query(Product).order_by(
        Product.created_at.desc()
    ).all()


@router.post("/products", response_model=ProductOut)
def create_product(
    payload: ProductCreate,
    db: Session = Depends(get_db),
    _: object = Depends(get_current_admin),
):
    row = Product(**payload.model_dump())

    # Inactive products cannot be bestsellers.
    if not row.is_active:
        row.is_bestseller = False

    db.add(row)
    db.commit()
    db.refresh(row)

    return row


@router.put("/products/{product_id}", response_model=ProductOut)
def update_product(
    product_id: UUID,
    payload: ProductCreate,
    db: Session = Depends(get_db),
    _: object = Depends(get_current_admin),
):
    row = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if not row:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    data = payload.model_dump()

    for key, value in data.items():
        setattr(row, key, value)

    if not row.is_active:
        row.is_bestseller = False

    db.commit()
    db.refresh(row)

    return row


@router.delete("/products/{product_id}")
def delete_product(
    product_id: UUID,
    db: Session = Depends(get_db),
    _: object = Depends(get_current_admin),
):
    row = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if not row:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    db.delete(row)
    db.commit()

    return {
        "message": "Product deleted"
    }
@router.get(
    "/admin/products/{product_id}",
    response_model=ProductOut
)
def get_admin_product(
    product_id: UUID,
    db: Session = Depends(get_db),
    _: object = Depends(get_current_admin)
):
    row = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if not row:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    return row