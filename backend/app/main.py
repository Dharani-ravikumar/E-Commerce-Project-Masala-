
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.db.session import Base, engine, SessionLocal

# ---------------- DATABASE MODELS ----------------

from app.models.entities import (
    Admin,
    Category,
    Product,
    SpiceLevel,
    StockMovement,
    HeroBanner,
    Recipe,
    OrderMessage,
     ContactMessage,
)

from app.models.home_entities import HomePageContent

# ---------------- SECURITY ----------------

from app.core.security import hash_password

# ---------------- API ROUTERS ----------------

from app.routers import (
    catalog,
    orders,
    admin,
    home,
    admin_home,
    recipes,
)

# ---------------- STORAGE ----------------

from app.services.storage import ensure_bucket


# ---------------- FASTAPI APPLICATION ----------------

app = FastAPI(
    title="Nattu Masala API",
    version="1.0.0"
)


# ---------------- CORS CONFIGURATION ----------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5176",
        "http://127.0.0.1:5176",
        *settings.allowed_origins
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------- REGISTER API ROUTERS ----------------

app.include_router(catalog.router, prefix="/api")
app.include_router(orders.router, prefix="/api")
app.include_router(admin.router, prefix="/api")

# Homepage APIs
app.include_router(home.router, prefix="/api")
app.include_router(admin_home.router, prefix="/api")

# Recipes APIs
app.include_router(recipes.router, prefix="/api")


# ---------------- APPLICATION STARTUP ----------------

@app.on_event("startup")
def startup():

    # Create all database tables
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()

    try:

        # ---------------- CREATE DEFAULT ADMIN ----------------

        existing_admin = db.query(Admin).filter(
            Admin.username == settings.admin_username
        ).first()

        if not existing_admin:

            db.add(
                Admin(
                    username=settings.admin_username,
                    password_hash=hash_password(
                        settings.admin_password
                    )
                )
            )

            db.commit()

            print("Default admin created successfully.")

        # ---------------- CREATE DEFAULT CATEGORIES ----------------

        if db.query(Category).count() == 0:

            categories = [
                ("Combos", "combos"),
                ("Masala Powders", "masala-powders"),
                ("Curry Pastes", "curry-pastes"),
                ("Pickles", "pickles"),
              
            ]

            for name, slug in categories:

                db.add(
                    Category(
                        name=name,
                        slug=slug,
                        description=(
                            "Discover traditional Nattu Masala flavours."
                        ),
                        image_url=(
                            f"{settings.rustfs_public_base_url.rstrip('/')}"
                            f"/categories/{slug}.jpeg"
                        )
                    )
                )

            db.commit()

            print("Default categories created successfully.")

            # ---------------- CREATE SAMPLE PRODUCTS ----------------

            for category in db.query(Category).all():

                sample_products = [
                    (
                        "Nattu Sambar Masala",
                        "nattu-sambar-masala",
                        89,
                        "100 g",
                        True
                    ),
                    (
                        "Chettinad Chicken Masala",
                        "chettinad-chicken-masala",
                        119,
                        "100 g",
                        True
                    ),
                    (
                        "Madras Rasam Powder",
                        "madras-rasam-powder",
                        79,
                        "100 g",
                        False
                    ),
                ]

                for name, slug, price, weight, bestseller in sample_products:

                    existing_product = db.query(Product).filter(
                        Product.slug == slug
                    ).first()

                    if not existing_product:

                        db.add(
                            Product(
                                category_id=category.id,
                                name=name,
                                slug=slug,
                                description=(
                                    "A homestyle blend crafted for "
                                    "comforting everyday cooking."
                                ),
                                ingredients=(
                                    "Coriander, chilli, cumin and selected spices."
                                ),
                                price=price,
                                mrp=price + 20,
                                weight=weight,
                                spice_level=SpiceLevel.MEDIUM,
                                stock_quantity=50,
                                image_url="/placeholders/product.svg",
                                is_bestseller=bestseller
                            )
                        )

                db.commit()

            print("Sample products created successfully.")

        else:

            db.commit()

    except Exception as exc:

        db.rollback()

        print(f"Database startup error: {exc}")

        raise

    finally:

        db.close()

    # ---------------- RUSTFS STORAGE ----------------

    try:

        ensure_bucket()

        print("RustFS bucket connection successful.")

    except Exception as exc:

        print(f"RustFS bucket setup skipped: {exc}")


# ---------------- HEALTH CHECK ----------------

@app.get("/")
def health():

    return {
        "message": "Nattu Masala API is running"
    }
