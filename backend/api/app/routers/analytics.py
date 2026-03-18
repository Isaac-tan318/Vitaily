from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.db.database import get_db
from app.models import AnalyticsEvent, User
from app.schemas import AnalyticsEventRequest

router = APIRouter(prefix='/v1/analytics', tags=['analytics'])


@router.post('/events')
def track_event(
    payload: AnalyticsEventRequest,
    db: Session = Depends(get_db),
    user: User | None = Depends(get_current_user),
):
    event = AnalyticsEvent(user_id=user.id if user else None, name=payload.name, properties=payload.properties)
    db.add(event)
    db.commit()
    return {'ok': True}
