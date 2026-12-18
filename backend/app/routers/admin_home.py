
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.core.dependencies import get_current_admin
from app.models.home_entities import HomePageContent
from app.schemas.home_dtos import (
    HomePageContentUpdate,
    HomePageContentResponse,
       
)

router = APIRouter()


# ---------------- DEFAULT HOMEPAGE SETTINGS ----------------

def get_or_create_homepage(db: Session):
    homepage = db.query(HomePageContent).filter(
        HomePageContent.id == 1
    ).first()

    if not homepage:
        homepage = HomePageContent(id=1)

        db.add(homepage)
        db.commit()
        db.refresh(homepage)

    return homepage


# ---------------- GET HOMEPAGE SETTINGS ----------------

@router.get(
    "/admin/homepage",
    response_model=HomePageContentResponse
)
def get_admin_homepage(
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin)
):
    return get_or_create_homepage(db)


# ---------------- UPDATE HOMEPAGE SETTINGS ----------------

@router.put(
    "/admin/homepage",
    response_model=HomePageContentResponse
)
def update_admin_homepage(
    data: HomePageContentUpdate,
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin)
):
    homepage = get_or_create_homepage(db)

    # Validate section order
    allowed_sections = {
        "categories",
        "bestsellers",
        "story",
        "features"
    }

    if (
        len(data.section_order) != len(allowed_sections)
        or set(data.section_order) != allowed_sections
    ):
        raise HTTPException(
            status_code=400,
            detail=(
                "Section order must contain categories, "
                "bestsellers, story and features exactly once."
            )
        )

    # Convert Pydantic data into dictionaries
    update_data = data.model_dump()

    update_data["features"] = [
        feature.model_dump()
        for feature in data.features
    ]

    # Update all homepage and footer fields
    for field, value in update_data.items():
        setattr(homepage, field, value)

    try:
        db.commit()
        db.refresh(homepage)

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Failed to save homepage settings"
        )

    return homepage
