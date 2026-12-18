
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.home_entities import HomePageContent
from app.schemas.home_dtos import HomePageContentResponse


router = APIRouter()


@router.get(
    "/homepage",
    response_model=HomePageContentResponse
)
def get_homepage(
    db: Session = Depends(get_db)
):
    homepage = db.query(HomePageContent).filter(
        HomePageContent.id == 1
    ).first()

    # Create default settings if they do not exist
    if not homepage:
        homepage = HomePageContent(id=1)

        db.add(homepage)
        db.commit()
        db.refresh(homepage)

    return homepage
