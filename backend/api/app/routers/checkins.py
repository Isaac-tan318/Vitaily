from sqlalchemy import desc, select
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.db.database import get_db
from app.models import CheckIn, MediaObject, User
from app.schemas import CheckInResponse, CreateCheckInResponse, SubmitCheckInRequest
from app.services.stats import check_in_to_response
from app.services.storage import create_upload_url, enqueue_check_in, make_blob_path

router = APIRouter(prefix='/v1/check-ins', tags=['checkins'])


@router.post('', response_model=CreateCheckInResponse)
def create_check_in(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    check_in = CheckIn(user_id=user.id, status='created', processing_stage='awaiting_upload')
    db.add(check_in)
    db.flush()

    video_blob_path = make_blob_path(user.id, check_in.id, 'video')
    voice_blob_path = make_blob_path(user.id, check_in.id, 'voice')
    db.add(MediaObject(check_in_id=check_in.id, kind='video', blob_path=video_blob_path))
    db.add(MediaObject(check_in_id=check_in.id, kind='voice', blob_path=voice_blob_path))
    db.commit()

    return {
        'checkInId': check_in.id,
        'videoUploadUrl': create_upload_url(video_blob_path),
        'voiceUploadUrl': create_upload_url(voice_blob_path),
        'videoBlobPath': video_blob_path,
        'voiceBlobPath': voice_blob_path,
    }


@router.post('/{check_in_id}/submit')
def submit_check_in(
    check_in_id: str,
    payload: SubmitCheckInRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    check_in = db.get(CheckIn, check_in_id)
    if not check_in or check_in.user_id != user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Check-in not found')

    check_in.status = 'queued'
    check_in.processing_stage = 'queued_for_analysis'
    check_in.sleep_score = payload.sleep_score
    check_in.stress_level = payload.stress_level
    check_in.symptom_flags = payload.symptom_flags
    check_in.video_blob_path = payload.video_blob_path
    check_in.voice_blob_path = payload.voice_blob_path

    media_rows = db.scalars(select(MediaObject).where(MediaObject.check_in_id == check_in.id)).all()
    for row in media_rows:
        row.status = 'uploaded'

    db.commit()
    enqueue_check_in(check_in.id)
    return {'queued': True}


@router.get('/{check_in_id}', response_model=CheckInResponse)
def get_check_in(check_in_id: str, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    check_in = db.get(CheckIn, check_in_id)
    if not check_in or check_in.user_id != user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Check-in not found')
    return check_in_to_response(db, check_in)


@router.get('/latest', response_model=CheckInResponse)
def latest_check_in(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    check_in = db.scalar(
        select(CheckIn)
        .where(CheckIn.user_id == user.id)
        .order_by(desc(CheckIn.created_at))
    )
    if not check_in:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='No check-ins found')
    return check_in_to_response(db, check_in)
