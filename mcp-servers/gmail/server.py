"""
Gmail MCP Server
Exposes Gmail functionality as MCP tools for AI integration

This server provides tools for:
- Reading and searching emails
- Sending emails
- Managing labels and threads
- Creating drafts
- Managing mailbox settings
"""

from mcp.server.fastmcp import FastMCP, Context
from contextlib import asynccontextmanager
from collections.abc import AsyncIterator
from dataclasses import dataclass
import asyncio
import json
import os
import base64
import email
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import Optional, List, Dict, Any
import logging
from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Gmail API scopes
SCOPES = [
    'https://www.googleapis.com/auth/gmail.readonly',
    'https://www.googleapis.com/auth/gmail.send',
    'https://www.googleapis.com/auth/gmail.modify',
    'https://www.googleapis.com/auth/gmail.compose'
]

# ============================================
# STEP 1: Define Context (Application State)
# ============================================
@dataclass
class AppContext:
    """Holds persistent resources for the Gmail MCP server."""
    gmail_service: Any
    credentials: Optional[Credentials]
    user_email: str
    initialized: bool = False

# ============================================
# STEP 2: Helper Functions
# ============================================

def get_credentials() -> Optional[Credentials]:
    """
    Get or refresh Gmail API credentials.
    Uses OAuth 2.0 flow with client ID and secret from environment variables.
    """
    creds = None
    token_file = os.getenv("GMAIL_TOKEN_FILE", "/app/token.json")
    
    # Try to load existing token
    if os.path.exists(token_file):
        try:
            creds = Credentials.from_authorized_user_file(token_file, SCOPES)
        except Exception as e:
            logger.warning(f"Could not load existing token: {e}")
    
    # If no valid credentials, check for refresh token
    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            try:
                creds.refresh(Request())
                logger.info("✅ Credentials refreshed successfully")
            except Exception as e:
                logger.error(f"Failed to refresh credentials: {e}")
                creds = None
        
        # If still no credentials, try OAuth flow
        if not creds:
            client_id = os.getenv("GMAIL_CLIENT_ID")
            client_secret = os.getenv("GMAIL_CLIENT_SECRET")
            refresh_token = os.getenv("GMAIL_REFRESH_TOKEN")
            
            if client_id and client_secret and refresh_token:
                # Create credentials from refresh token
                creds = Credentials(
                    token=None,
                    refresh_token=refresh_token,
                    token_uri="https://oauth2.googleapis.com/token",
                    client_id=client_id,
                    client_secret=client_secret,
                    scopes=SCOPES
                )
                # Refresh to get access token
                try:
                    creds.refresh(Request())
                    logger.info("✅ Credentials created from refresh token")
                except Exception as e:
                    logger.error(f"Failed to create credentials: {e}")
                    creds = None
            else:
                logger.warning("⚠️ OAuth credentials not found. Please set GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, and GMAIL_REFRESH_TOKEN")
    
    # Save token if we have valid credentials
    if creds and creds.valid:
        try:
            os.makedirs(os.path.dirname(token_file), exist_ok=True)
            with open(token_file, 'w') as token:
                token.write(creds.to_json())
        except Exception as e:
            logger.warning(f"Could not save token: {e}")
    
    return creds

def build_gmail_service(creds: Credentials):
    """Build Gmail API service from credentials."""
    try:
        service = build('gmail', 'v1', credentials=creds)
        return service
    except Exception as e:
        logger.error(f"Failed to build Gmail service: {e}")
        return None

def decode_message_body(message_data: Dict[str, Any]) -> str:
    """Decode Gmail message body from base64url encoding."""
    body = ""
    payload = message_data.get('payload', {})
    
    # Check for multipart message
    parts = payload.get('parts', [])
    if parts:
        for part in parts:
            mime_type = part.get('mimeType', '')
            body_data = part.get('body', {}).get('data', '')
            if body_data:
                if mime_type == 'text/plain' or mime_type == 'text/html':
                    try:
                        decoded = base64.urlsafe_b64decode(body_data).decode('utf-8')
                        body += decoded
                    except Exception as e:
                        logger.warning(f"Could not decode part: {e}")
    else:
        # Single part message
        body_data = payload.get('body', {}).get('data', '')
        if body_data:
            try:
                body = base64.urlsafe_b64decode(body_data).decode('utf-8')
            except Exception as e:
                logger.warning(f"Could not decode body: {e}")
    
    return body

# ============================================
# STEP 3: Implement Lifespan Management
# ============================================
@asynccontextmanager
async def app_lifespan(server: FastMCP) -> AsyncIterator[AppContext]:
    """
    CRITICAL: Manages resource lifecycle.
    - Initializes Gmail API connection ONCE when server starts
    - Cleans up resources when server stops
    """
    logger.info("📧 Initializing Gmail MCP Server...")
    
    # Get user email from environment
    user_email = os.getenv("GMAIL_USER_EMAIL", "")
    
    # Get credentials
    creds = get_credentials()
    
    if not creds or not creds.valid:
        logger.error("❌ Failed to obtain valid Gmail credentials")
        logger.error("Please ensure GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, and GMAIL_REFRESH_TOKEN are set")
        gmail_service = None
    else:
        # Build Gmail service
        gmail_service = build_gmail_service(creds)
        if gmail_service:
            logger.info(f"✅ Gmail MCP Server initialized for {user_email}")
        else:
            logger.error("❌ Failed to build Gmail service")
    
    try:
        # Yield context available to all tools
        yield AppContext(
            gmail_service=gmail_service,
            credentials=creds,
            user_email=user_email,
            initialized=gmail_service is not None
        )
    finally:
        # CRITICAL: Clean up resources
        logger.info("🛑 Shutting down Gmail MCP Server...")

# ============================================
# STEP 4: Initialize MCP Server
# ============================================
mcp = FastMCP(
    "gmail",
    instructions="Gmail MCP server exposing Gmail functionality (read, send, search, manage emails) as tools for AI integration",
    lifespan=app_lifespan
)

# ============================================
# STEP 5: Define MCP Tools
# ============================================

@mcp.tool()
async def list_messages(ctx: Context, query: str = "", max_results: int = 10) -> str:
    """List Gmail messages.
    
    Retrieves a list of email messages from the user's Gmail inbox.
    Supports Gmail search query syntax for filtering.
    
    Args:
        ctx: Server context (automatically provided)
        query: Gmail search query (e.g., "from:example@gmail.com", "subject:meeting", "is:unread")
        max_results: Maximum number of messages to return (default: 10, max: 100)
        
    Returns:
        JSON list of messages with IDs, thread IDs, snippet, and metadata
    """
    try:
        if not ctx.request_context.lifespan_context.initialized:
            return json.dumps({
                "success": False,
                "error": "Gmail service not initialized. Check credentials."
            }, indent=2)
        
        service = ctx.request_context.lifespan_context.gmail_service
        user_email = ctx.request_context.lifespan_context.user_email
        
        # Validate max_results
        max_results = min(max(1, max_results), 100)
        
        # Build request
        request_params = {
            'userId': 'me',
            'maxResults': max_results
        }
        
        if query:
            request_params['q'] = query
        
        # Execute request
        results = service.users().messages().list(**request_params).execute()
        messages = results.get('messages', [])
        
        # Get message details
        message_list = []
        for msg in messages[:max_results]:
            try:
                message = service.users().messages().get(
                    userId='me',
                    id=msg['id'],
                    format='metadata',
                    metadataHeaders=['From', 'To', 'Subject', 'Date']
                ).execute()
                
                headers = {h['name']: h['value'] for h in message.get('payload', {}).get('headers', [])}
                
                message_list.append({
                    'id': message['id'],
                    'threadId': message['threadId'],
                    'snippet': message.get('snippet', ''),
                    'from': headers.get('From', ''),
                    'to': headers.get('To', ''),
                    'subject': headers.get('Subject', ''),
                    'date': headers.get('Date', ''),
                    'labels': message.get('labelIds', [])
                })
            except Exception as e:
                logger.warning(f"Could not get message {msg.get('id')}: {e}")
                continue
        
        return json.dumps({
            "success": True,
            "count": len(message_list),
            "messages": message_list,
            "query": query
        }, indent=2)
        
    except HttpError as e:
        return json.dumps({
            "success": False,
            "error": f"Gmail API error: {e.content.decode() if hasattr(e, 'content') else str(e)}"
        }, indent=2)
    except Exception as e:
        return json.dumps({
            "success": False,
            "error": str(e)
        }, indent=2)

@mcp.tool()
async def get_message(ctx: Context, message_id: str) -> str:
    """Get a specific Gmail message by ID.
    
    Retrieves the full content of a Gmail message including body, headers, and attachments.
    
    Args:
        ctx: Server context (automatically provided)
        message_id: The Gmail message ID to retrieve
        
    Returns:
        JSON object with complete message details including body, headers, and metadata
    """
    try:
        if not ctx.request_context.lifespan_context.initialized:
            return json.dumps({
                "success": False,
                "error": "Gmail service not initialized. Check credentials."
            }, indent=2)
        
        service = ctx.request_context.lifespan_context.gmail_service
        
        # Get full message
        message = service.users().messages().get(
            userId='me',
            id=message_id,
            format='full'
        ).execute()
        
        # Extract headers
        headers = {h['name']: h['value'] for h in message.get('payload', {}).get('headers', [])}
        
        # Decode body
        body = decode_message_body(message)
        
        result = {
            "success": True,
            "id": message['id'],
            "threadId": message['threadId'],
            "snippet": message.get('snippet', ''),
            "from": headers.get('From', ''),
            "to": headers.get('To', ''),
            "cc": headers.get('Cc', ''),
            "bcc": headers.get('Bcc', ''),
            "subject": headers.get('Subject', ''),
            "date": headers.get('Date', ''),
            "body": body,
            "labels": message.get('labelIds', []),
            "sizeEstimate": message.get('sizeEstimate', 0)
        }
        
        return json.dumps(result, indent=2)
        
    except HttpError as e:
        return json.dumps({
            "success": False,
            "error": f"Gmail API error: {e.content.decode() if hasattr(e, 'content') else str(e)}"
        }, indent=2)
    except Exception as e:
        return json.dumps({
            "success": False,
            "error": str(e)
        }, indent=2)

@mcp.tool()
async def send_email(ctx: Context, to: str, subject: str, body: str, cc: str = "", bcc: str = "") -> str:
    """Send an email via Gmail.
    
    Creates and sends an email message through the user's Gmail account.
    
    Args:
        ctx: Server context (automatically provided)
        to: Recipient email address(es), comma-separated for multiple
        subject: Email subject line
        body: Email body content (plain text)
        cc: CC recipient email address(es), comma-separated (optional)
        bcc: BCC recipient email address(es), comma-separated (optional)
        
    Returns:
        JSON result indicating success or failure with message ID
    """
    try:
        if not ctx.request_context.lifespan_context.initialized:
            return json.dumps({
                "success": False,
                "error": "Gmail service not initialized. Check credentials."
            }, indent=2)
        
        service = ctx.request_context.lifespan_context.gmail_service
        user_email = ctx.request_context.lifespan_context.user_email
        
        # Create message
        message = MIMEText(body)
        message['to'] = to
        message['subject'] = subject
        if cc:
            message['cc'] = cc
        if bcc:
            message['bcc'] = bcc
        message['from'] = user_email
        
        # Encode message
        raw_message = base64.urlsafe_b64encode(message.as_bytes()).decode('utf-8')
        
        # Send message
        send_message = service.users().messages().send(
            userId='me',
            body={'raw': raw_message}
        ).execute()
        
        return json.dumps({
            "success": True,
            "messageId": send_message['id'],
            "threadId": send_message.get('threadId', ''),
            "to": to,
            "subject": subject
        }, indent=2)
        
    except HttpError as e:
        return json.dumps({
            "success": False,
            "error": f"Gmail API error: {e.content.decode() if hasattr(e, 'content') else str(e)}"
        }, indent=2)
    except Exception as e:
        return json.dumps({
            "success": False,
            "error": str(e)
        }, indent=2)

@mcp.tool()
async def search_messages(ctx: Context, query: str, max_results: int = 10) -> str:
    """Search Gmail messages using Gmail search syntax.
    
    Searches for messages matching the provided query using Gmail's powerful search operators.
    
    Args:
        ctx: Server context (automatically provided)
        query: Gmail search query (e.g., "from:example@gmail.com", "subject:meeting", "is:unread", "has:attachment")
        max_results: Maximum number of results to return (default: 10, max: 100)
        
    Returns:
        JSON list of matching messages with metadata
    """
    try:
        # Use list_messages with query
        return await list_messages(ctx, query=query, max_results=max_results)
    except Exception as e:
        return json.dumps({
            "success": False,
            "error": str(e)
        }, indent=2)

@mcp.tool()
async def get_labels(ctx: Context) -> str:
    """Get all Gmail labels.
    
    Retrieves a list of all labels (system and user-created) in the user's Gmail account.
    
    Args:
        ctx: Server context (automatically provided)
        
    Returns:
        JSON list of labels with IDs, names, and types
    """
    try:
        if not ctx.request_context.lifespan_context.initialized:
            return json.dumps({
                "success": False,
                "error": "Gmail service not initialized. Check credentials."
            }, indent=2)
        
        service = ctx.request_context.lifespan_context.gmail_service
        
        # Get labels
        results = service.users().labels().list(userId='me').execute()
        labels = results.get('labels', [])
        
        label_list = []
        for label in labels:
            label_list.append({
                'id': label['id'],
                'name': label['name'],
                'type': label.get('type', 'user'),
                'messageListVisibility': label.get('messageListVisibility', ''),
                'labelListVisibility': label.get('labelListVisibility', '')
            })
        
        return json.dumps({
            "success": True,
            "count": len(label_list),
            "labels": label_list
        }, indent=2)
        
    except HttpError as e:
        return json.dumps({
            "success": False,
            "error": f"Gmail API error: {e.content.decode() if hasattr(e, 'content') else str(e)}"
        }, indent=2)
    except Exception as e:
        return json.dumps({
            "success": False,
            "error": str(e)
        }, indent=2)

@mcp.tool()
async def create_draft(ctx: Context, to: str, subject: str, body: str) -> str:
    """Create a Gmail draft.
    
    Creates a draft email message without sending it.
    
    Args:
        ctx: Server context (automatically provided)
        to: Recipient email address(es), comma-separated for multiple
        subject: Email subject line
        body: Email body content (plain text)
        
    Returns:
        JSON result with draft ID
    """
    try:
        if not ctx.request_context.lifespan_context.initialized:
            return json.dumps({
                "success": False,
                "error": "Gmail service not initialized. Check credentials."
            }, indent=2)
        
        service = ctx.request_context.lifespan_context.gmail_service
        user_email = ctx.request_context.lifespan_context.user_email
        
        # Create message
        message = MIMEText(body)
        message['to'] = to
        message['subject'] = subject
        message['from'] = user_email
        
        # Encode message
        raw_message = base64.urlsafe_b64encode(message.as_bytes()).decode('utf-8')
        
        # Create draft
        draft = service.users().drafts().create(
            userId='me',
            body={
                'message': {'raw': raw_message}
            }
        ).execute()
        
        return json.dumps({
            "success": True,
            "draftId": draft['id'],
            "messageId": draft['message']['id'],
            "to": to,
            "subject": subject
        }, indent=2)
        
    except HttpError as e:
        return json.dumps({
            "success": False,
            "error": f"Gmail API error: {e.content.decode() if hasattr(e, 'content') else str(e)}"
        }, indent=2)
    except Exception as e:
        return json.dumps({
            "success": False,
            "error": str(e)
        }, indent=2)

@mcp.tool()
async def mark_as_read(ctx: Context, message_id: str) -> str:
    """Mark a message as read.
    
    Removes the UNREAD label from a Gmail message.
    
    Args:
        ctx: Server context (automatically provided)
        message_id: The Gmail message ID to mark as read
        
    Returns:
        JSON result indicating success or failure
    """
    try:
        if not ctx.request_context.lifespan_context.initialized:
            return json.dumps({
                "success": False,
                "error": "Gmail service not initialized. Check credentials."
            }, indent=2)
        
        service = ctx.request_context.lifespan_context.gmail_service
        
        # Remove UNREAD label
        message = service.users().messages().modify(
            userId='me',
            id=message_id,
            body={'removeLabelIds': ['UNREAD']}
        ).execute()
        
        return json.dumps({
            "success": True,
            "messageId": message['id'],
            "labels": message.get('labelIds', [])
        }, indent=2)
        
    except HttpError as e:
        return json.dumps({
            "success": False,
            "error": f"Gmail API error: {e.content.decode() if hasattr(e, 'content') else str(e)}"
        }, indent=2)
    except Exception as e:
        return json.dumps({
            "success": False,
            "error": str(e)
        }, indent=2)

# ============================================
# STEP 6: Main Entry Point
# ============================================
async def main():
    """Run the MCP server using stdio transport (for AI integration)."""
    logger.info("🚀 Starting Gmail MCP Server...")
    await mcp.run_stdio_async()

if __name__ == "__main__":
    asyncio.run(main())

