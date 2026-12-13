"""Registration demonstration for a Lambda Function URL."""
import base64
import json
import uuid
from datetime import datetime, timezone

EVENTS = ("AWS Lambda Workshop", "Cloud Computing Workshop", "Cybersecurity Workshop")

def respond(code, payload):
    return {
        "statusCode": code,
        "headers": {"Content-Type": "application/json", "Cache-Control": "no-store"},
        "body": json.dumps(payload),
    }

def lambda_handler(event, context):
    if not isinstance(event, dict):
        return respond(400, {"status": "Failed", "message": "Invalid request."})
    method = event.get("requestContext", {}).get("http", {}).get("method")
    if method != "POST":
        return respond(405, {"status": "Failed", "message": "Use POST."})
    try:
        raw = event.get("body")
        if not isinstance(raw, str) or len(raw) > 8192:
            raise ValueError()
        if event.get("isBase64Encoded"):
            raw = base64.b64decode(raw, validate=True).decode("utf-8")
        if len(raw.encode("utf-8")) > 4096:
            raise ValueError()
        data = json.loads(raw)
        if not isinstance(data, dict):
            raise ValueError()
    except (ValueError, UnicodeError):
        return respond(400, {"status": "Failed", "message": "Invalid JSON body."})
    fields = {}
    for key, limit in (("name", 80), ("register_number", 30), ("event", 80)):
        value = data.get(key)
        if not isinstance(value, str) or not value.strip() or len(value.strip()) > limit:
            return respond(400, {"status": "Failed", "message": "Invalid or missing field: " + key})
        fields[key] = value.strip()
    if fields["event"] not in EVENTS:
        return respond(400, {"status": "Failed", "message": "Select a supported event."})
    return respond(200, {
        "status": "Success",
        "registration_id": "AWS-" + uuid.uuid4().hex[:8].upper(),
        "student_name": fields["name"],
        "register_number": fields["register_number"],
        "event": fields["event"],
        "registered_at": datetime.now(timezone.utc).isoformat(),
        "request_id": context.aws_request_id,
    })
