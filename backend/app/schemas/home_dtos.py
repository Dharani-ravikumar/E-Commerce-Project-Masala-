
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, ConfigDict, Field


# ---------------- FEATURES ----------------

class HomeFeature(BaseModel):
    title: str = Field(min_length=1, max_length=150)
    description: str = Field(default="", max_length=500)
    icon: str = Field(default="Leaf", max_length=50)


# ---------------- HOMEPAGE CONTENT ----------------

class HomePageContentUpdate(BaseModel):

    # Categories
    categories_eyebrow: str = Field(default="", max_length=150)
    categories_title: str = Field(default="", max_length=255)
    categories_description: str = ""
    categories_visible: bool = True
    category_ids: List[str] = []

    # Bestsellers
    bestsellers_eyebrow: str = Field(default="", max_length=150)
    bestsellers_title: str = Field(default="", max_length=255)
    bestsellers_description: str = ""
    bestsellers_visible: bool = True
    bestseller_product_ids: List[str] = []

    # Our Story
    story_eyebrow: str = Field(default="", max_length=150)
    story_title: str = Field(default="", max_length=255)
    story_description: str = ""
    story_image_url: Optional[str] = None
    story_button_text: str = Field(default="", max_length=150)
    story_button_link: str = Field(default="/shop", max_length=255)
    story_visible: bool = True

    # Features
    features_visible: bool = True
    features: List[HomeFeature] = []

    # Section order
    section_order: List[str] = Field(
        default_factory=lambda: [
            "categories",
            "bestsellers",
            "story",
            "features"
        ]
    )


# ---------------- RESPONSE ----------------

class HomePageContentResponse(HomePageContentUpdate):
    id: int

    model_config = ConfigDict(from_attributes=True)


from typing import Optional, List
from pydantic import BaseModel, ConfigDict, Field


# ---------------- FEATURES ----------------

class HomeFeature(BaseModel):
    title: str = Field(min_length=1, max_length=150)
    description: str = Field(default="", max_length=500)
    icon: str = Field(default="Leaf", max_length=50)


# ---------------- HOMEPAGE CONTENT ----------------

class HomePageContentUpdate(BaseModel):

    # Categories
    categories_eyebrow: str = Field(default="", max_length=150)
    categories_title: str = Field(default="", max_length=255)
    categories_description: str = ""
    categories_visible: bool = True
    category_ids: List[str] = Field(default_factory=list)

    # Bestsellers
    bestsellers_eyebrow: str = Field(default="", max_length=150)
    bestsellers_title: str = Field(default="", max_length=255)
    bestsellers_description: str = ""
    bestsellers_visible: bool = True
    bestseller_product_ids: List[str] = Field(default_factory=list)

    # Our Story
    story_eyebrow: str = Field(default="", max_length=150)
    story_title: str = Field(default="", max_length=255)
    story_description: str = ""
    story_image_url: Optional[str] = None
    story_button_text: str = Field(default="", max_length=150)
    story_button_link: str = Field(default="/shop", max_length=255)
    story_visible: bool = True

    # Features
    features_visible: bool = True
    features: List[HomeFeature] = Field(default_factory=list)

    # Footer
    footer_visible: bool = True
    footer_customer_care_email: str = Field(
        default="nattumasala@gmail.com",
        max_length=255
    )
    footer_customer_care_phone: str = Field(
        default="987876781",
        max_length=30
    )
    footer_working_days: str = Field(
        default="Monday – Saturday",
        max_length=100
    )
    footer_working_hours: str = Field(
        default="9:00 AM – 6:00 PM",
        max_length=100
    )

    # Section order
    section_order: List[str] = Field(
        default_factory=lambda: [
            "categories",
            "bestsellers",
            "story",
            "features"
        ]
    )


# ---------------- RESPONSE ----------------

class HomePageContentResponse(HomePageContentUpdate):
    id: int

    model_config = ConfigDict(from_attributes=True)
