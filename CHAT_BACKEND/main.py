from fastapi import FastAPI, HTTPException, BackgroundTasks
from pydantic import BaseModel
import firebase_admin
from firebase_admin import credentials, messaging

app = FastAPI(title="PromptRefiner Notification Service")

# Firebase Admin SDK Initialize
cred = credentials.Certificate("serviceAccountKey.json")
firebase_admin.initialize_app(cred)

user_tokens_db = {}

class TokenRegistration(BaseModel):
    user_id: str
    fcm_token: str

class NotificationPayload(BaseModel):
    sender_id: str
    receiver_id: str
    title: str
    body: str

@app.post("/api/register-token")
async def register_token(data: TokenRegistration):
    if not data.user_id or not data.fcm_token:
        raise HTTPException(status_code=400, detail="Invalid data")
    user_tokens_db[data.user_id] = data.fcm_token
    print(f"\n[TOKEN REGISTERED] User: {data.user_id} -> Token: {data.fcm_token[:20]}...\n")
    return {"status": "success", "message": "Token registered successfully"}

def send_fcm_notification(token: str, title: str, body: str, sender_id: str):
    try:
        message = messaging.Message(
            notification=messaging.Notification(title=title, body=body),
            data={"sender_id": sender_id, "type": "chat_message"},
            token=token,
        )
        response = messaging.send(message)
        print(f"[FCM SUCCESS] Notification sent: {response}")
    except Exception as e:
        print(f"[FCM ERROR] Failed to send: {str(e)}")

@app.post("/api/send-notification")
async def trigger_notification(payload: NotificationPayload, background_tasks: BackgroundTasks):
    receiver_token = user_tokens_db.get(payload.receiver_id)
    if not receiver_token:
        return {"status": "failed", "message": "Receiver offline or token not found"}
    
    background_tasks.add_task(
        send_fcm_notification, 
        token=receiver_token, 
        title=payload.title, 
        body=payload.body,
        sender_id=payload.sender_id
    )
    return {"status": "queued", "message": "Notification is processing"}