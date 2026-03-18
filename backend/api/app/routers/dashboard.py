from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.db.database import get_db
from app.models import User, UserPreference
from app.schemas import DashboardResponse, PreferenceRequest
from app.services.stats import compute_dashboard

router = APIRouter(tags=['dashboard'])


@router.get('/v1/dashboard', response_model=DashboardResponse)
def get_dashboard(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return compute_dashboard(db, user)


@router.put('/v1/preferences')
def update_preferences(
    payload: PreferenceRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    preference = db.get(UserPreference, user.id)
    if not preference:
        preference = UserPreference(user_id=user.id)
        db.add(preference)
    preference.motivation = payload.motivation
    preference.priority_metrics = payload.priority_metrics
    preference.desired_outcome = payload.desired_outcome
    user.onboarding_complete = True
    db.commit()
    return compute_dashboard(db, user)['user']
