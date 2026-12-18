
from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    Boolean,
    JSON,
    DateTime,
    func,
)

from app.db.session import Base


class HomePageContent(Base):
    __tablename__ = "homepage_content"

    id = Column(Integer, primary_key=True, default=1)

    # ---------------- CATEGORIES SECTION ----------------

    categories_eyebrow = Column(
        String(150),
        default="Find your favourite"
    )

    categories_title = Column(
        String(255),
        default="Shop by category"
    )

    categories_description = Column(
        Text,
        default="From everyday essentials to regional favourites, discover a blend for every meal."
    )

    categories_visible = Column(Boolean, default=True)

    category_ids = Column(JSON, default=list)

    # ---------------- BESTSELLERS SECTION ----------------

    bestsellers_eyebrow = Column(
        String(150),
        default="Loved in home kitchens"
    )

    bestsellers_title = Column(
        String(255),
        default="Our bestsellers"
    )

    bestsellers_description = Column(
        Text,
        default="A few much-loved blends that make everyday cooking feel special."
    )

    bestsellers_visible = Column(Boolean, default=True)

    bestseller_product_ids = Column(JSON, default=list)

    # ---------------- OUR STORY SECTION ----------------

    story_eyebrow = Column(
        String(150),
        default="The Nattu Masala way"
    )

    story_title = Column(
        String(255),
        default="Good food begins with ingredients that feel like home."
    )

    story_description = Column(
        Text,
        default="Inspired by the familiar aromas of a traditional kitchen, Nattu Masala celebrates honest flavours, comforting recipes and the joy of sharing a meal."
    )

    story_image_url = Column(
        String(1000),
        nullable=True
    )

    story_button_text = Column(
        String(150),
        default="Discover our collection"
    )

    story_button_link = Column(
        String(255),
        default="/shop"
    )

    story_visible = Column(Boolean, default=True)

    # ---------------- FEATURES SECTION ----------------

    features_visible = Column(Boolean, default=True)

    features = Column(
        JSON,
        default=lambda: [
            {
                "title": "Carefully selected",
                "description": "Ingredients chosen with care",
                "icon": "Sprout"
            },
            {
                "title": "Flavour-first blends",
                "description": "Made for everyday cooking",
                "icon": "Leaf"
            },
            {
                "title": "Packed with care",
                "description": "A little goodness in every pack",
                "icon": "PackageCheck"
            }
        ]
    )

    # ---------------- FOOTER SECTION ----------------

    footer_visible = Column(
        Boolean,
        default=True,
        nullable=False
    )

    footer_customer_care_email = Column(
        String(255),
        default="nattumasala@gmail.com"
    )

    footer_customer_care_phone = Column(
        String(30),
        default="987876781"
    )

    footer_working_days = Column(
        String(100),
        default="Monday – Saturday"
    )

    footer_working_hours = Column(
        String(100),
        default="9:00 AM – 6:00 PM"
    )

    # ---------------- SECTION ORDER ----------------

    section_order = Column(
        JSON,
        default=lambda: [
            "categories",
            "bestsellers",
            "story",
            "features"
        ]
    )

    updated_at = Column(
        DateTime,
        server_default=func.now(),
        onupdate=func.now()
    )
