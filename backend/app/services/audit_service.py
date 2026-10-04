from typing import Optional
from sqlalchemy.orm import Session
from app.models.models import AuditLog, Notification, NotificationType

def log_audit_event(
    db: Session,
    action: str,
    entity_type: str,
    entity_id: Optional[str] = None,
    user_id: Optional[int] = None,
    user_email: Optional[str] = None,
    details: Optional[str] = None,
    ip_address: Optional[str] = None
):
    """Creates a permanent audit log entry for regulatory and administrative tracking."""
    log_entry = AuditLog(
        user_id=user_id,
        user_email=user_email,
        action=action,
        entity_type=entity_type,
        entity_id=str(entity_id) if entity_id else None,
        details=details,
        ip_address=ip_address
    )
    db.add(log_entry)
    db.commit()

def create_in_app_notification(
    db: Session,
    user_id: int,
    title: str,
    message: str,
    notification_type: str = NotificationType.SYSTEM.value,
    link: Optional[str] = None
) -> Notification:
    """Dispatches an in-app notification to a user."""
    notif = Notification(
        user_id=user_id,
        title=title,
        message=message,
        type=notification_type,
        link=link,
        read=False
    )
    db.add(notif)
    db.commit()
    db.refresh(notif)
    return notif
