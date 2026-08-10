import os
import sqlite3
import uuid
import datetime
import json
from typing import List, Optional, Any
from fastapi import FastAPI, Depends, HTTPException, status, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
import jwt
import bcrypt

# Constants
SECRET_KEY = os.getenv("JWT_SECRET", "supersecretkey")
ALGORITHM = "HS256"
DB_PATH = "journey.db"

app = FastAPI(title="Journey Intelligence API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

security = HTTPBearer()

# DB Helpers
def get_db():
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
    finally:
        conn.close()

def execute_query(query: str, params: tuple = (), commit: bool = False):
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    try:
        cursor = conn.cursor()
        cursor.execute(query, params)
        if commit:
            conn.commit()
            return cursor.lastrowid
        return cursor.fetchall()
    finally:
        conn.close()
        
def execute_query_one(query: str, params: tuple = ()):
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    try:
        cursor = conn.cursor()
        cursor.execute(query, params)
        return cursor.fetchone()
    finally:
        conn.close()

def execute_modify(query: str, params: tuple = ()):
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    try:
        cursor = conn.cursor()
        cursor.execute(query, params)
        conn.commit()
        return cursor.rowcount
    finally:
        conn.close()

# Schema Setup
def init_db():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.executescript("""
        CREATE TABLE IF NOT EXISTS tenants (
            id TEXT PRIMARY KEY,
            name TEXT,
            slug TEXT UNIQUE,
            settings TEXT,
            created_at TEXT
        );
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            email TEXT UNIQUE,
            password_hash TEXT,
            display_name TEXT,
            avatar_url TEXT,
            is_active INTEGER DEFAULT 1,
            created_at TEXT
        );
        CREATE TABLE IF NOT EXISTS tenant_memberships (
            id TEXT PRIMARY KEY,
            tenant_id TEXT,
            user_id TEXT,
            platform_role TEXT,
            created_at TEXT,
            UNIQUE(tenant_id, user_id)
        );
        CREATE TABLE IF NOT EXISTS campaigns (
            id TEXT PRIMARY KEY,
            tenant_id TEXT,
            name TEXT,
            archetype TEXT,
            state TEXT DEFAULT 'draft',
            objective TEXT,
            hypothesis TEXT,
            scope TEXT,
            start_date TEXT,
            end_date TEXT,
            output_template TEXT,
            settings TEXT,
            created_by TEXT,
            created_at TEXT
        );
        CREATE TABLE IF NOT EXISTS campaign_memberships (
            id TEXT PRIMARY KEY,
            campaign_id TEXT,
            user_id TEXT,
            role TEXT,
            created_at TEXT,
            UNIQUE(campaign_id, user_id, role)
        );
        CREATE TABLE IF NOT EXISTS state_transitions (
            id TEXT PRIMARY KEY,
            campaign_id TEXT,
            from_state TEXT,
            to_state TEXT,
            actor_id TEXT,
            reason TEXT,
            created_at TEXT
        );
        CREATE TABLE IF NOT EXISTS audit_events (
            id TEXT PRIMARY KEY,
            tenant_id TEXT,
            campaign_id TEXT,
            actor_id TEXT,
            event_type TEXT,
            event_category TEXT,
            entity_type TEXT,
            entity_id TEXT,
            metadata TEXT,
            correlation_id TEXT,
            created_at TEXT
        );
    """)
    
    # Seed default tenant and user
    cursor.execute("SELECT id FROM tenants WHERE slug = 'default'")
    tenant = cursor.fetchone()
    if not tenant:
        tenant_id = str(uuid.uuid4())
        now = datetime.datetime.utcnow().isoformat()
        cursor.execute("INSERT INTO tenants (id, name, slug, settings, created_at) VALUES (?, ?, ?, ?, ?)",
                       (tenant_id, "Default Organization", "default", "{}", now))
        
        cursor.execute("SELECT id FROM users WHERE email = 'admin@journeylens.com'")
        user = cursor.fetchone()
        if not user:
            user_id = str(uuid.uuid4())
            password_hash = bcrypt.hashpw(b"admin123", bcrypt.gensalt()).decode('utf-8')
            cursor.execute("INSERT INTO users (id, email, password_hash, display_name, is_active, created_at) VALUES (?, ?, ?, ?, ?, ?)",
                           (user_id, "admin@journeylens.com", password_hash, "Admin", 1, now))
            
            membership_id = str(uuid.uuid4())
            cursor.execute("INSERT INTO tenant_memberships (id, tenant_id, user_id, platform_role, created_at) VALUES (?, ?, ?, ?, ?)",
                           (membership_id, tenant_id, user_id, "platform_admin", now))
    
    conn.commit()
    conn.close()

@app.on_event("startup")
def on_startup():
    init_db()

# Models
def create_token(user_id: str):
    expire = datetime.datetime.utcnow() + datetime.timedelta(days=1)
    return jwt.encode({"sub": user_id, "exp": expire.timestamp()}, SECRET_KEY, algorithm=ALGORITHM)

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid token")
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user = execute_query_one("SELECT * FROM users WHERE id = ?", (user_id,))
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")
        
    memberships = execute_query("SELECT * FROM tenant_memberships WHERE user_id = ?", (user_id,))
    if not memberships:
        raise HTTPException(status_code=403, detail="No tenant membership")
        
    user_dict = dict(user)
    user_dict.pop("password_hash")
    user_dict["tenant_id"] = memberships[0]["tenant_id"]
    user_dict["platform_role"] = memberships[0]["platform_role"]
    return user_dict

def log_audit(tenant_id: str, actor_id: str, event_type: str, event_category: str, entity_type: str, entity_id: str, metadata: dict = None, campaign_id: str = None):
    audit_id = str(uuid.uuid4())
    now = datetime.datetime.utcnow().isoformat()
    meta_str = json.dumps(metadata) if metadata else "{}"
    execute_modify(
        "INSERT INTO audit_events (id, tenant_id, campaign_id, actor_id, event_type, event_category, entity_type, entity_id, metadata, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        (audit_id, tenant_id, campaign_id, actor_id, event_type, event_category, entity_type, entity_id, meta_str, now)
    )

# Endpoints
class RegisterReq(BaseModel):
    email: str
    password: str
    display_name: str

@app.post("/api/auth/register")
def register(req: RegisterReq):
    user = execute_query_one("SELECT * FROM users WHERE email = ?", (req.email,))
    if user:
        return {"success": False, "error": {"code": "ALREADY_EXISTS", "message": "Email already exists"}}
    
    tenant = execute_query_one("SELECT id FROM tenants WHERE slug = 'default'")
    if not tenant:
        return {"success": False, "error": {"code": "INTERNAL_ERROR", "message": "Default tenant not found"}}
    
    user_id = str(uuid.uuid4())
    now = datetime.datetime.utcnow().isoformat()
    password_hash = bcrypt.hashpw(req.password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    
    execute_modify(
        "INSERT INTO users (id, email, password_hash, display_name, is_active, created_at) VALUES (?, ?, ?, ?, ?, ?)",
        (user_id, req.email, password_hash, req.display_name, 1, now)
    )
    
    membership_id = str(uuid.uuid4())
    execute_modify(
        "INSERT INTO tenant_memberships (id, tenant_id, user_id, platform_role, created_at) VALUES (?, ?, ?, ?, ?)",
        (membership_id, tenant["id"], user_id, "user", now)
    )
    
    token = create_token(user_id)
    return {"success": True, "data": {"token": token, "user": {"id": user_id, "email": req.email, "display_name": req.display_name}}}

class LoginReq(BaseModel):
    email: str
    password: str

@app.post("/api/auth/login")
def login(req: LoginReq):
    user = execute_query_one("SELECT * FROM users WHERE email = ?", (req.email,))
    if not user or not bcrypt.checkpw(req.password.encode('utf-8'), user["password_hash"].encode('utf-8')):
        return {"success": False, "error": {"code": "UNAUTHORIZED", "message": "Invalid email or password"}}
        
    token = create_token(user["id"])
    user_dict = dict(user)
    user_dict.pop("password_hash")
    return {"success": True, "data": {"token": token, "user": user_dict}}

@app.get("/api/auth/me")
def get_me(user: dict = Depends(get_current_user)):
    return {"success": True, "data": user}

@app.get("/api/campaigns")
def list_campaigns(state: Optional[str] = None, page: int = 1, limit: int = 50, search: Optional[str] = None, user: dict = Depends(get_current_user)):
    query = "SELECT * FROM campaigns WHERE tenant_id = ?"
    params = [user["tenant_id"]]
    
    if state:
        query += " AND state = ?"
        params.append(state)
    if search:
        query += " AND name LIKE ?"
        params.append(f"%{search}%")
        
    query += " ORDER BY created_at DESC LIMIT ? OFFSET ?"
    params.extend([limit, (page - 1) * limit])
    
    campaigns = execute_query(query, tuple(params))
    return {"success": True, "data": [dict(c) for c in campaigns]}

class CreateCampaignReq(BaseModel):
    name: str
    archetype: Optional[str] = None
    objective: Optional[str] = None
    hypothesis: Optional[str] = None
    scope: Optional[str] = None
    start_date: Optional[str] = None
    end_date: Optional[str] = None

@app.post("/api/campaigns")
def create_campaign(req: CreateCampaignReq, user: dict = Depends(get_current_user)):
    campaign_id = str(uuid.uuid4())
    now = datetime.datetime.utcnow().isoformat()
    
    execute_modify(
        "INSERT INTO campaigns (id, tenant_id, name, archetype, objective, hypothesis, scope, start_date, end_date, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        (campaign_id, user["tenant_id"], req.name, req.archetype, req.objective, req.hypothesis, req.scope, req.start_date, req.end_date, user["id"], now)
    )
    
    mem_id = str(uuid.uuid4())
    execute_modify(
        "INSERT INTO campaign_memberships (id, campaign_id, user_id, role, created_at) VALUES (?, ?, ?, ?, ?)",
        (mem_id, campaign_id, user["id"], "owner", now)
    )
    
    log_audit(user["tenant_id"], user["id"], "campaign_created", "campaign", "campaign", campaign_id, {"name": req.name}, campaign_id)
    
    campaign = execute_query_one("SELECT * FROM campaigns WHERE id = ?", (campaign_id,))
    return {"success": True, "data": dict(campaign)}

@app.get("/api/campaigns/{id}")
def get_campaign(id: str, user: dict = Depends(get_current_user)):
    campaign = execute_query_one("SELECT * FROM campaigns WHERE id = ? AND tenant_id = ?", (id, user["tenant_id"]))
    if not campaign:
        return {"success": False, "error": {"code": "NOT_FOUND", "message": "Campaign not found"}}
    
    mem = execute_query_one("SELECT * FROM campaign_memberships WHERE campaign_id = ? AND user_id = ?", (id, user["id"]))
    if not mem and user["platform_role"] != "platform_admin":
        return {"success": False, "error": {"code": "FORBIDDEN", "message": "Not a member"}}
        
    members = execute_query("SELECT * FROM campaign_memberships WHERE campaign_id = ?", (id,))
    c_dict = dict(campaign)
    c_dict["members"] = [dict(m) for m in members]
    return {"success": True, "data": c_dict}

class UpdateCampaignReq(BaseModel):
    name: Optional[str] = None
    archetype: Optional[str] = None
    objective: Optional[str] = None
    hypothesis: Optional[str] = None
    scope: Optional[str] = None

@app.patch("/api/campaigns/{id}")
def update_campaign(id: str, req: UpdateCampaignReq, user: dict = Depends(get_current_user)):
    campaign = execute_query_one("SELECT * FROM campaigns WHERE id = ? AND tenant_id = ?", (id, user["tenant_id"]))
    if not campaign:
        return {"success": False, "error": {"code": "NOT_FOUND", "message": "Campaign not found"}}
        
    mem = execute_query_one("SELECT * FROM campaign_memberships WHERE campaign_id = ? AND user_id = ? AND role = 'owner'", (id, user["id"]))
    if not mem and user["platform_role"] != "platform_admin":
        return {"success": False, "error": {"code": "FORBIDDEN", "message": "Must be owner"}}
        
    update_fields = []
    params = []
    for field, val in req.dict(exclude_unset=True).items():
        update_fields.append(f"{field} = ?")
        params.append(val)
        
    if not update_fields:
        return {"success": True, "data": dict(campaign)}
        
    params.append(id)
    execute_modify(f"UPDATE campaigns SET {', '.join(update_fields)} WHERE id = ?", tuple(params))
    
    log_audit(user["tenant_id"], user["id"], "campaign_updated", "campaign", "campaign", id, req.dict(exclude_unset=True), id)
    
    updated = execute_query_one("SELECT * FROM campaigns WHERE id = ?", (id,))
    return {"success": True, "data": dict(updated)}

class TransitionReq(BaseModel):
    to_state: str
    reason: Optional[str] = None

@app.post("/api/campaigns/{id}/state")
def transition_state(id: str, req: TransitionReq, user: dict = Depends(get_current_user)):
    campaign = execute_query_one("SELECT * FROM campaigns WHERE id = ? AND tenant_id = ?", (id, user["tenant_id"]))
    if not campaign:
        return {"success": False, "error": {"code": "NOT_FOUND", "message": "Campaign not found"}}
        
    mem = execute_query_one("SELECT * FROM campaign_memberships WHERE campaign_id = ? AND user_id = ? AND role = 'owner'", (id, user["id"]))
    if not mem and user["platform_role"] != "platform_admin":
        return {"success": False, "error": {"code": "FORBIDDEN", "message": "Must be owner"}}
        
    curr = campaign["state"]
    to = req.to_state
    
    if curr == to:
        return {"success": True, "data": dict(campaign)}
        
    if to == "archived" and curr not in ["published", "recommendation_tracking"]:
        return {"success": False, "error": {"code": "INVALID_TRANSITION", "message": "Archived only from published or recommendation_tracking"}}
        
    execute_modify("UPDATE campaigns SET state = ? WHERE id = ?", (to, id))
    
    now = datetime.datetime.utcnow().isoformat()
    trans_id = str(uuid.uuid4())
    execute_modify("INSERT INTO state_transitions (id, campaign_id, from_state, to_state, actor_id, reason, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
                   (trans_id, id, curr, to, user["id"], req.reason, now))
                   
    log_audit(user["tenant_id"], user["id"], "campaign_transition", "campaign", "campaign", id, {"from": curr, "to": to}, id)
    
    updated = execute_query_one("SELECT * FROM campaigns WHERE id = ?", (id,))
    return {"success": True, "data": dict(updated)}

@app.post("/api/campaigns/{id}/clone")
def clone_campaign(id: str, user: dict = Depends(get_current_user)):
    campaign = execute_query_one("SELECT * FROM campaigns WHERE id = ? AND tenant_id = ?", (id, user["tenant_id"]))
    if not campaign:
        return {"success": False, "error": {"code": "NOT_FOUND", "message": "Campaign not found"}}
        
    mem = execute_query_one("SELECT * FROM campaign_memberships WHERE campaign_id = ? AND user_id = ? AND role = 'owner'", (id, user["id"]))
    if not mem and user["platform_role"] != "platform_admin":
        return {"success": False, "error": {"code": "FORBIDDEN", "message": "Must be owner"}}
        
    new_id = str(uuid.uuid4())
    now = datetime.datetime.utcnow().isoformat()
    execute_modify(
        "INSERT INTO campaigns (id, tenant_id, name, archetype, objective, hypothesis, scope, start_date, end_date, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        (new_id, user["tenant_id"], campaign["name"] + " (Copy)", campaign["archetype"], campaign["objective"], campaign["hypothesis"], campaign["scope"], campaign["start_date"], campaign["end_date"], user["id"], now)
    )
    
    mem_id = str(uuid.uuid4())
    execute_modify(
        "INSERT INTO campaign_memberships (id, campaign_id, user_id, role, created_at) VALUES (?, ?, ?, ?, ?)",
        (mem_id, new_id, user["id"], "owner", now)
    )
    
    log_audit(user["tenant_id"], user["id"], "campaign_cloned", "campaign", "campaign", new_id, {"source": id}, new_id)
    
    new_campaign = execute_query_one("SELECT * FROM campaigns WHERE id = ?", (new_id,))
    return {"success": True, "data": dict(new_campaign)}
    
@app.get("/api/campaigns/{id}/members")
def list_members(id: str, user: dict = Depends(get_current_user)):
    campaign = execute_query_one("SELECT * FROM campaigns WHERE id = ? AND tenant_id = ?", (id, user["tenant_id"]))
    if not campaign:
        return {"success": False, "error": {"code": "NOT_FOUND", "message": "Campaign not found"}}
    
    members = execute_query("SELECT * FROM campaign_memberships WHERE campaign_id = ?", (id,))
    return {"success": True, "data": [dict(m) for m in members]}

class AddMemberReq(BaseModel):
    user_id: str
    role: str

@app.post("/api/campaigns/{id}/members")
def add_member(id: str, req: AddMemberReq, user: dict = Depends(get_current_user)):
    mem = execute_query_one("SELECT * FROM campaign_memberships WHERE campaign_id = ? AND user_id = ? AND role = 'owner'", (id, user["id"]))
    if not mem and user["platform_role"] != "platform_admin":
        return {"success": False, "error": {"code": "FORBIDDEN", "message": "Must be owner"}}
        
    mem_id = str(uuid.uuid4())
    now = datetime.datetime.utcnow().isoformat()
    try:
        execute_modify("INSERT INTO campaign_memberships (id, campaign_id, user_id, role, created_at) VALUES (?, ?, ?, ?, ?)",
                       (mem_id, id, req.user_id, req.role, now))
    except sqlite3.IntegrityError:
        return {"success": False, "error": {"code": "CONFLICT", "message": "Member already exists"}}
        
    log_audit(user["tenant_id"], user["id"], "member_added", "membership", "user", req.user_id, {"role": req.role}, id)
    return {"success": True, "data": {"id": mem_id, "campaign_id": id, "user_id": req.user_id, "role": req.role}}

@app.delete("/api/campaigns/{id}/members/{target_user_id}")
def remove_member(id: str, target_user_id: str, user: dict = Depends(get_current_user)):
    mem = execute_query_one("SELECT * FROM campaign_memberships WHERE campaign_id = ? AND user_id = ? AND role = 'owner'", (id, user["id"]))
    if not mem and user["platform_role"] != "platform_admin":
        return {"success": False, "error": {"code": "FORBIDDEN", "message": "Must be owner"}}
        
    execute_modify("DELETE FROM campaign_memberships WHERE campaign_id = ? AND user_id = ?", (id, target_user_id))
    log_audit(user["tenant_id"], user["id"], "member_removed", "membership", "user", target_user_id, {}, id)
    return {"success": True, "data": {}}

@app.get("/api/campaigns/{id}/audit")
def get_campaign_audit(id: str, page: int = 1, limit: int = 50, user: dict = Depends(get_current_user)):
    events = execute_query("SELECT * FROM audit_events WHERE campaign_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?", (id, limit, (page - 1) * limit))
    return {"success": True, "data": [dict(e) for e in events]}

@app.get("/api/audit")
def get_platform_audit(page: int = 1, limit: int = 50, user: dict = Depends(get_current_user)):
    if user["platform_role"] != "platform_admin":
        return {"success": False, "error": {"code": "FORBIDDEN", "message": "Admin only"}}
        
    events = execute_query("SELECT * FROM audit_events ORDER BY created_at DESC LIMIT ? OFFSET ?", (limit, (page - 1) * limit))
    return {"success": True, "data": [dict(e) for e in events]}
