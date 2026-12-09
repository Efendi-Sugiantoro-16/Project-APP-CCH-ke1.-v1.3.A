#!/usr/bin/env python3
"""
🧪 Webhook Signature Generator & Tester
PT Pos Indonesia (Persero) - CCH AI Engine

Purpose: Generate valid HMAC-SHA256 signatures for webhook testing
Usage:
    python test_webhook_signature.py
    
    OR for custom values:
    python test_webhook_signature.py --ticket TEST123 --status 102 --timestamp 1733183429

Security:
    - Uses same HMAC-SHA256 algorithm as production
    - Reads WEBHOOK_SECRET from .env file
    - Generates signatures that will pass verification
"""

import hmac
import hashlib
import time
import argparse
import json
from pathlib import Path
from dotenv import load_dotenv
import os

# Load .env file
env_path = Path(__file__).parent / ".env"
load_dotenv(env_path)

WEBHOOK_SECRET = os.getenv("WEBHOOK_SECRET", "cch-webhook-secret-key-2026-ultra-secure-random-string-change-in-production")


def generate_signature(ticket_id: str, status_code: str, timestamp: int) -> str:
    """
    Generate HMAC-SHA256 signature for webhook payload
    
    Args:
        ticket_id: Ticket ID (e.g. "40005CC202612...")
        status_code: Status code (e.g. "102")
        timestamp: Unix timestamp
    
    Returns:
        Hex-encoded HMAC-SHA256 signature
    """
    message = f"{ticket_id}:{status_code}:{timestamp}"
    signature = hmac.new(
        WEBHOOK_SECRET.encode('utf-8'),
        message.encode('utf-8'),
        hashlib.sha256
    ).hexdigest()
    
    return signature


def generate_full_payload(
    ticket_id: str,
    status_code: str,
    chat_id: str,
    shipment_number: str = "POSTEST123456ID",
    customer_name: str = "Efendi Sugiantoro (Test)",
    officer_note: str = "[TEST] Automated webhook test",
    target_office: str = "60000",
    timestamp: int = None
) -> dict:
    """
    Generate complete webhook payload with valid signature
    
    Returns:
        Dict ready to be sent as JSON to webhook endpoint
    """
    if timestamp is None:
        timestamp = int(time.time())
    
    signature = generate_signature(ticket_id, status_code, timestamp)
    
    payload = {
        "ticket_id": ticket_id,
        "status_code": status_code,
        "chat_id": chat_id,
        "shipment_number": shipment_number,
        "customer_name": customer_name,
        "officer_note": officer_note,
        "target_office": target_office,
        "signature": signature,
        "timestamp": timestamp
    }
    
    return payload


def test_webhook_locally():
    """
    Test webhook by sending HTTP POST to local server
    Requires: CCH-AI-ENGINE running on localhost:8000
    """
    import requests
    
    print("🧪 Testing webhook locally...")
    print(f"🔐 Using WEBHOOK_SECRET: {WEBHOOK_SECRET[:20]}...")
    print()
    
    # Generate test payload
    payload = generate_full_payload(
        ticket_id="TEST40005CC20261202154445888",
        status_code="102",
        chat_id="YOUR_TELEGRAM_CHAT_ID",  # Replace with your actual chat ID!
        shipment_number="POSTEST123456ID",
        customer_name="Efendi Sugiantoro (Test)",
        officer_note="[TEST] Webhook signature test from Python script",
        target_office="60000"
    )
    
    print("📤 Sending webhook payload:")
    print(json.dumps(payload, indent=2))
    print()
    
    try:
        response = requests.post(
            "http://localhost:8000/api/webhooks/status-update",
            json=payload,
            timeout=10
        )
        
        print(f"📥 Response Status: {response.status_code}")
        print(f"📥 Response Body:")
        print(json.dumps(response.json(), indent=2))
        
        if response.status_code == 200:
            print("\n✅ SUCCESS! Webhook accepted and notification sent!")
            print(f"⚡ Latency: {response.json().get('latency_ms')}ms")
        else:
            print(f"\n❌ FAILED! Status {response.status_code}")
            
    except requests.exceptions.ConnectionError:
        print("❌ ERROR: Could not connect to localhost:8000")
        print("💡 Make sure CCH-AI-ENGINE is running: uvicorn app.main:app --reload")
    except Exception as e:
        print(f"❌ ERROR: {e}")


def main():
    parser = argparse.ArgumentParser(description="Generate webhook signatures for testing")
    parser.add_argument("--ticket", default="TEST40005CC20261202154445888", help="Ticket ID")
    parser.add_argument("--status", default="102", help="Status code")
    parser.add_argument("--chat-id", default="YOUR_TELEGRAM_CHAT_ID", help="Telegram chat ID")
    parser.add_argument("--timestamp", type=int, default=None, help="Unix timestamp (default: now)")
    parser.add_argument("--test", action="store_true", help="Send test webhook to localhost:8000")
    
    args = parser.parse_args()
    
    if args.test:
        test_webhook_locally()
        return
    
    # Generate signature only
    timestamp = args.timestamp or int(time.time())
    signature = generate_signature(args.ticket, args.status, timestamp)
    
    print("🔐 Webhook Signature Generator")
    print("=" * 60)
    print(f"Ticket ID:    {args.ticket}")
    print(f"Status Code:  {args.status}")
    print(f"Timestamp:    {timestamp}")
    print(f"Secret:       {WEBHOOK_SECRET[:20]}... (from .env)")
    print("=" * 60)
    print(f"✅ Signature:  {signature}")
    print()
    
    # Generate full payload
    payload = generate_full_payload(
        args.ticket,
        args.status,
        args.chat_id,
        timestamp=timestamp
    )
    
    print("📋 Full Webhook Payload (JSON):")
    print(json.dumps(payload, indent=2))
    print()
    
    print("💡 Usage:")
    print("1. Copy the JSON above")
    print("2. Send POST request to http://localhost:8000/api/webhooks/status-update")
    print("3. Or use: python test_webhook_signature.py --test")


if __name__ == "__main__":
    main()
