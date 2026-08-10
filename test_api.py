import urllib.request
import urllib.error
import json
import time
import subprocess
import os
import sys

PORT = 8000
API_URL = f"http://127.0.0.1:{PORT}/api"

def make_request(path, data=None, method="GET", token=None):
    url = f"{API_URL}{path}"
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
        
    req_data = json.dumps(data).encode("utf-8") if data else None
    req = urllib.request.Request(url, data=req_data, headers=headers, method=method)
    
    try:
        with urllib.request.urlopen(req) as res:
            return json.loads(res.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8")
        try:
            return json.loads(body)
        except:
            return {"success": False, "error": {"code": str(e.code), "message": body}}
    except urllib.error.URLError as e:
        return {"success": False, "error": {"code": "CONNECTION_ERROR", "message": str(e.reason)}}

def run_tests():
    print("=== Testing Auth API Endpoints ===")
    
    # 1. Login with seeded admin credentials
    print("\n1. Logging in as admin@journeylens.com / admin123...")
    res = make_request("/auth/login", {"email": "admin@journeylens.com", "password": "admin123"}, method="POST")
    print("Response:", json.dumps(res, indent=2))
    
    if not res.get("success"):
        print("Login failed! Exiting.")
        return
        
    token = res["data"]["token"]
    user_id = res["data"]["user"]["id"]
    
    # 2. Get profile profile details
    print("\n2. Fetching current user profile /auth/me...")
    me_res = make_request("/auth/me", token=token)
    print("Response:", json.dumps(me_res, indent=2))
    
    # 3. Create a campaign
    print("\n3. Creating a new journey campaign...")
    campaign_data = {
        "name": "Acme User Onboarding Study",
        "archetype": "journey_study",
        "objective": "Identify friction in customer signup flow",
        "hypothesis": "Friction is causing dropoff at billing screen",
        "scope": "All self-serve signups in Q3"
    }
    create_res = make_request("/campaigns", campaign_data, method="POST", token=token)
    print("Response:", json.dumps(create_res, indent=2))
    
    if not create_res.get("success"):
        print("Campaign creation failed! Exiting.")
        return
        
    campaign_id = create_res["data"]["id"]
    
    # 4. List all campaigns
    print("\n4. Fetching campaigns list...")
    list_res = make_request("/campaigns", token=token)
    print("Response:", json.dumps(list_res, indent=2))
    
    # 5. Transition Campaign state
    print("\n5. Advancing campaign state to Data Preparation...")
    transition_res = make_request(f"/campaigns/{campaign_id}/state", {"to_state": "data_preparation", "reason": "Basic objectives set"}, method="POST", token=token)
    print("Response:", json.dumps(transition_res, indent=2))
    
    # 6. Fetch Campaign audit trail
    print("\n6. Fetching campaign audit log...")
    audit_res = make_request(f"/campaigns/{campaign_id}/audit", token=token)
    print("Response:", json.dumps(audit_res, indent=2))

if __name__ == "__main__":
    # Start the backend uvicorn server in the background
    print("Starting FastAPI backend server...")
    cwd = os.path.dirname(os.path.abspath(__file__))
    api_dir = os.path.join(cwd, "apps", "api")
    
    # Prefer Anaconda python Command
    py_cmd = "python"
    user_profile = os.environ.get("USERPROFILE", "")
    prog_data = os.environ.get("ProgramData", "")
    
    paths_to_check = [
        os.path.join(user_profile, "AppData", "Local", "anaconda3", "python.exe"),
        os.path.join(prog_data, "anaconda3", "python.exe"),
        "C:\\anaconda3\\python.exe"
    ]
    for p in paths_to_check:
        if os.path.exists(p):
            py_cmd = p
            break
            
    print(f"Using Python executable: {py_cmd}")
    proc = subprocess.Popen([py_cmd, "-m", "uvicorn", "main:app", "--port", str(PORT)], cwd=api_dir)
    
    # Wait for startup
    time.sleep(4)
    
    try:
        run_tests()
    finally:
        print("\nShutting down backend server...")
        proc.terminate()
        proc.wait()
