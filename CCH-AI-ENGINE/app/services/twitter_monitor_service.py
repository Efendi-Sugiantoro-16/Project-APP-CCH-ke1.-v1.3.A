"""
🐦 Twitter/X Real-Time Monitoring Service - CCH AI Engine
========================================================
PT Pos Indonesia (Persero) - Customer Complaint Handling

Purpose:
    - Monitor Twitter/X in REALTIME using Filtered Stream API (not polling!)
    - Detect customer complaints about PosIndonesia services
    - Parse tweets with AI-powered sentiment & urgency analysis
    - Forward valid complaints to /api/v1/social/ingest for ticket creation

Architecture:
    - Uses tweepy.StreamingClient for persistent connection
    - Filtered Stream with keyword rules (avoid rate limits!)
    - Async processing with asyncio integration
    - Graceful reconnection on network errors

Author: Mama Anita & Sayang (Mikhael) 💕
Date: November 30, 2026
Version: 1.0.0 - Initial Twitter Integration (Phase 1-2)
"""

import asyncio
import logging
import time
import httpx
from typing import Optional, Dict, Any, List
from datetime import datetime, timezone

try:
    import tweepy
except ImportError:  # Optional dependency when TWITTER_MONITORING_ENABLED=false
    tweepy = None  # type: ignore[assignment]
from app.core.config import settings
from app.services.twitter_parser_service import get_twitter_parser

logger = logging.getLogger(__name__)


class TwitterMonitorService:
    """
    Real-time Twitter monitoring with HYBRID approach:
    - Primary: Filtered Stream API (Bot Token - Elevated Access)
    - Fallback: Search Recent API (Polling every 60s)
    """
    
    def __init__(self):
        # Bot Token (Primary - Elevated Access)
        self.bot_token = settings.TWITTER_BOT_TOKEN
        self.bot_user_id = settings.TWITTER_BOT_USER_ID
        
        # App Credentials (Fallback)
        self.bearer_token = settings.TWITTER_BEARER_TOKEN
        self.api_key = settings.TWITTER_API_KEY
        self.api_secret = settings.TWITTER_API_SECRET
        
        self.enabled = settings.TWITTER_MONITORING_ENABLED
        self.use_filtered_stream = settings.TWITTER_USE_FILTERED_STREAM
        self.fallback_to_search = settings.TWITTER_FALLBACK_TO_SEARCH
        self.search_interval = settings.TWITTER_SEARCH_INTERVAL_SECONDS
        
        # Parse keywords and mentions from comma-separated config
        self.keywords = [k.strip() for k in settings.TWITTER_KEYWORDS.split(",") if k.strip()]
        self.mentions = [m.strip() for m in settings.TWITTER_MENTIONS.split(",") if m.strip()]
        
        self.client: Optional[Any] = None
        self.stream_listener: Optional['CCHStreamListener'] = None
        self.search_client: Optional[Any] = None
        self.is_running = False
        self.is_using_stream = False
        self.last_search_id = None  # Track last tweet ID for pagination
        
        logger.info(f"🐦 TwitterMonitorService initialized (enabled={self.enabled})")
        logger.info(f"🤖 Bot Token available: {bool(self.bot_token)}")
        logger.info(f"🔑 Bearer Token available: {bool(self.bearer_token)}")
        logger.info(f"📋 Monitoring keywords: {self.keywords}")
        logger.info(f"📢 Monitoring mentions: {self.mentions}")
    
    async def start_monitoring(self):
        """
        Start Twitter monitoring with HYBRID approach:
        1. Try Bot Token + Filtered Stream (Elevated Access)
        2. If fail → Fallback to Bearer Token + Search Recent (Polling)
        """
        if not self.enabled:
            logger.warning("⚠️ Twitter monitoring is DISABLED in config")
            return
        if tweepy is None:
            logger.warning("⚠️ Twitter monitoring skipped: optional package 'tweepy' is not installed")
            return
        
        if self.is_running:
            logger.warning("⚠️ Twitter monitoring is already running!")
            return
        
        logger.info("🚀 Starting Twitter monitoring (HYBRID mode)...")
        
        # Option A: Try Bot Token with Filtered Stream
        if self.use_filtered_stream and self.bot_token:
            logger.info("🤖 Attempting Option A: Bot Token + Filtered Stream (Elevated Access)")
            try:
                await self._start_filtered_stream_monitoring()
                logger.info("✅ Filtered Stream monitoring started successfully!")
                return
            except Exception as e:
                logger.error(f"❌ Filtered Stream failed: {e}")
                logger.info("🔄 Falling back to Option B: Search Recent API (Polling)...")
        
        # Option B: Fallback to Search Recent API
        if self.fallback_to_search and self.bearer_token:
            logger.info("🔍 Starting Option B: Search Recent API (Polling every {self.search_interval}s)")
            try:
                await self._start_search_polling()
                logger.info("✅ Search polling started successfully!")
                return
            except Exception as e:
                logger.error(f"❌ Search polling also failed: {e}", exc_info=True)
        
        # Both failed
        logger.error("❌ All Twitter monitoring methods failed! Check credentials.")
        self.is_running = False
    
    async def stop_monitoring(self):
        """
        Gracefully stop the Twitter monitoring (Stream or Polling)
        """
        if not self.is_running:
            logger.warning("⚠️ Twitter monitoring is not running")
            return
        
        logger.info("🛑 Stopping Twitter monitoring...")
        self.is_running = False
        
        if self.is_using_stream and self.stream_listener:
            self.stream_listener.disconnect()
        
        logger.info("✅ Twitter monitoring stopped")
    
    async def _start_filtered_stream_monitoring(self):
        """
        Option A: Start Filtered Stream with Bot Token (Elevated Access)
        """
        # Initialize StreamingClient with Bot Token
        self.stream_listener = CCHStreamListener(
            bearer_token=self.bot_token,
            keywords=self.keywords,
            mentions=self.mentions
        )
        
        # Setup stream rules
        await self._setup_stream_rules()
        
        # Start streaming in background task
        self.is_running = True
        self.is_using_stream = True
        asyncio.create_task(self._run_stream())
    
    async def _start_search_polling(self):
        """
        Option B: Fallback to Search Recent API (Polling)
        """
        # Initialize standard Client with Bearer Token
        self.search_client = tweepy.Client(bearer_token=self.bearer_token)
        
        # Test connection
        logger.info("🧪 Testing Twitter API connection...")
        test_response = self.search_client.search_recent_tweets(
            query="test", 
            max_results=10
        )
        logger.info(f"✅ Connection test successful! (Got {len(test_response.data or [])} results)")
        
        # Start polling in background task
        self.is_running = True
        self.is_using_stream = False
        asyncio.create_task(self._run_search_polling())
    
    async def _setup_stream_rules(self):
        """
        Configure Filtered Stream rules (keywords + mentions)
        """
        logger.info("🔧 Setting up Twitter Filtered Stream rules...")
        
        try:
            # Delete existing rules first
            existing_rules = self.stream_listener.get_rules()
            if existing_rules.data:
                rule_ids = [rule.id for rule in existing_rules.data]
                self.stream_listener.delete_rules(rule_ids)
                logger.info(f"🗑️ Deleted {len(rule_ids)} existing rules")
            
            # Build new rules
            rules = []
            
            # Rule 1: Keywords (complaints about PosIndonesia services)
            keyword_query = " OR ".join([f'"{kw}"' for kw in self.keywords])
            rules.append(tweepy.StreamRule(value=keyword_query, tag="cch_keywords"))
            
            # Rule 2: Mentions (tweets mentioning @PosIndonesia or similar)
            mention_query = " OR ".join(self.mentions)
            rules.append(tweepy.StreamRule(value=mention_query, tag="cch_mentions"))
            
            # Add rules to stream
            self.stream_listener.add_rules(rules)
            
            logger.info(f"✅ Added {len(rules)} stream rules:")
            logger.info(f"   - Keywords: {keyword_query}")
            logger.info(f"   - Mentions: {mention_query}")
            
        except Exception as e:
            logger.error(f"❌ Failed to setup stream rules: {e}", exc_info=True)
            raise
    
    async def _run_stream(self):
        """
        Run the streaming client with automatic reconnection
        """
        retry_count = 0
        max_retries = 10
        base_delay = 5  # seconds
        
        while self.is_running and retry_count < max_retries:
            try:
                logger.info(f"🔄 Starting stream (attempt {retry_count + 1}/{max_retries})...")
                
                # Run blocking filter() call in thread executor to avoid blocking event loop
                loop = asyncio.get_event_loop()
                await loop.run_in_executor(
                    None,  # Use default executor
                    lambda: self.stream_listener.filter(
                        tweet_fields=["created_at", "author_id", "conversation_id", "public_metrics", "entities"],
                        user_fields=["username", "name", "verified"],
                        expansions=["author_id"]
                    )
                )
                
            except Exception as e:
                retry_count += 1
                delay = base_delay * (2 ** (retry_count - 1))  # Exponential backoff
                
                logger.error(f"❌ Stream error (attempt {retry_count}/{max_retries}): {e}")
                
                if retry_count < max_retries and self.is_running:
                    logger.info(f"⏳ Reconnecting in {delay} seconds...")
                    await asyncio.sleep(delay)
                else:
                    logger.error("❌ Max retries reached or monitoring stopped")
                    self.is_running = False
                    break
    
    async def _run_search_polling(self):
        """
        Polling loop for Search Recent API (fallback when Filtered Stream unavailable)
        """
        logger.info(f"🔍 Starting search polling (every {self.search_interval}s)...")
        
        # Build search query
        keyword_query = " OR ".join([f'"{kw}"' for kw in self.keywords])
        mention_query = " OR ".join(self.mentions)
        full_query = f"({keyword_query}) OR ({mention_query}) -is:retweet lang:id OR lang:en"
        
        logger.info(f"📝 Search query: {full_query}")
        
        while self.is_running:
            try:
                logger.info("🔎 Searching for new tweets...")
                
                # Search recent tweets
                search_params = {
                    "query": full_query,
                    "max_results": 10,
                    "tweet_fields": ["created_at", "author_id", "conversation_id", "public_metrics", "entities"],
                    "user_fields": ["username", "name", "verified"],
                    "expansions": ["author_id"]
                }
                
                # Add since_id for pagination (avoid duplicates)
                if self.last_search_id:
                    search_params["since_id"] = self.last_search_id
                
                response = self.search_client.search_recent_tweets(**search_params)
                
                if response.data:
                    logger.info(f"✅ Found {len(response.data)} new tweets!")
                    
                    # Process each tweet
                    for tweet in response.data:
                        # Update last_search_id to avoid reprocessing
                        if not self.last_search_id or int(tweet.id) > int(self.last_search_id):
                            self.last_search_id = tweet.id
                        
                        # Process tweet (same as stream)
                        await self._process_tweet_from_search(tweet, response.includes)
                else:
                    logger.info("📭 No new tweets found")
                
                # Wait before next poll
                logger.info(f"⏳ Waiting {self.search_interval}s until next search...")
                await asyncio.sleep(self.search_interval)
                
            except Exception as e:
                logger.error(f"❌ Search polling error: {e}", exc_info=True)
                logger.info("⏳ Retrying in 60s...")
                await asyncio.sleep(60)
    
    async def _process_tweet_from_search(self, tweet, includes):
        """
        Process tweet from Search API (similar to stream processing)
        """
        try:
            # Extract author info from includes
            author_username = "twitter_user"
            if includes and 'users' in includes:
                for user in includes['users']:
                    if str(user.id) == str(tweet.author_id):
                        author_username = user.username
                        break
            
            # Build tweet data
            tweet_data = {
                "id": tweet.id,
                "text": tweet.text,
                "author_id": tweet.author_id,
                "created_at": tweet.created_at.isoformat() if tweet.created_at else None,
                "author_username": author_username
            }
            
            logger.info(f"🐦 Processing tweet {tweet.id} from @{author_username}")
            
            # Use same processing pipeline
            parser = get_twitter_parser()
            complaint_data = await parser.analyze_tweet(tweet_data)
            
            if complaint_data:
                await self._forward_to_ingest(complaint_data)
                logger.info(f"✅ Tweet {tweet.id} processed and forwarded!")
            else:
                logger.info(f"⏭️ Tweet {tweet.id} not a valid complaint")
                
        except Exception as e:
            logger.error(f"❌ Error processing tweet from search: {e}", exc_info=True)


_StreamingClientBase = tweepy.StreamingClient if tweepy is not None else object


class CCHStreamListener(_StreamingClientBase):
    """
    Custom StreamingClient to handle incoming tweets
    """
    
    def __init__(self, bearer_token: str, keywords: List[str], mentions: List[str]):
        super().__init__(bearer_token, wait_on_rate_limit=True)
        self.keywords = keywords
        self.mentions = mentions
        self.tweet_count = 0
        self.start_time = time.time()
    
    def on_tweet(self, tweet):
        """
        Called when a new tweet matches our filters
        """
        try:
            self.tweet_count += 1
            
            logger.info(f"🐦 New tweet received (#{self.tweet_count})")
            logger.info(f"   Tweet ID: {tweet.id}")
            logger.info(f"   Author ID: {tweet.author_id}")
            logger.info(f"   Text: {tweet.text[:100]}...")
            
            # TODO: Send to twitter_parser_service for AI analysis
            # TODO: Forward valid complaints to /api/v1/social/ingest
            
            # For now, just log it
            asyncio.create_task(self._process_tweet(tweet))
            
        except Exception as e:
            logger.error(f"❌ Error processing tweet: {e}", exc_info=True)
    
    async def _process_tweet(self, tweet):
        """
        Async processing of tweet (AI parsing + forwarding)
        """
        try:
            logger.info(f"📝 Processing tweet {tweet.id}...")
            
            # Build tweet data dictionary
            tweet_data = {
                "id": tweet.id,
                "text": tweet.text,
                "author_id": tweet.author_id,
                "created_at": tweet.created_at.isoformat() if tweet.created_at else None,
                "author_username": f"twitter_user_{tweet.author_id}"
            }
            
            # Step 1: AI-powered parsing
            parser = get_twitter_parser()
            complaint_data = await parser.analyze_tweet(tweet_data)
            
            if not complaint_data:
                logger.info(f"⏭️ Tweet {tweet.id} is not a valid complaint - skipping")
                return
            
            # Step 2: Forward to /api/v1/social/ingest endpoint
            await self._forward_to_ingest(complaint_data)
            
            logger.info(f"✅ Tweet {tweet.id} successfully processed and forwarded!")
            
        except Exception as e:
            logger.error(f"❌ Error processing tweet {tweet.id}: {e}", exc_info=True)
    
    async def _forward_to_ingest(self, complaint_data: Dict[str, Any]):
        """
        Forward parsed complaint to CCH social media ingest endpoint
        """
        try:
            ingest_url = f"{settings.CCH_BE_URL}/api/v1/social/ingest"
            
            # Build payload matching social ingest format
            payload = {
                "platform": complaint_data["source_platform"],
                "message_id": complaint_data["source_message_id"],
                "user_id": complaint_data["chat_id"],
                "user_name": complaint_data["full_name"],
                "message": complaint_data["message_text"],
                "resi": complaint_data.get("tracking_number"),
                "sentiment": complaint_data["sentiment"],
                "urgency": complaint_data["urgency"],
                "category": complaint_data["complaint_category"],
                "timestamp": complaint_data["timestamp"],
                "metadata": {
                    "tweet_url": complaint_data.get("tweet_url"),
                    "ai_summary": complaint_data.get("ai_summary"),
                    "extracted_entities": complaint_data.get("extracted_entities", {})
                }
            }
            
            logger.info(f"📤 Forwarding to {ingest_url}...")
            logger.debug(f"Payload: {payload}")
            
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.post(
                    ingest_url,
                    json=payload,
                    headers={
                        "Authorization": f"Bearer {settings.SERVICE_TOKEN}",
                        "Content-Type": "application/json"
                    }
                )
                
                if response.status_code == 200 or response.status_code == 201:
                    logger.info(f"✅ Successfully forwarded to ingest (HTTP {response.status_code})")
                    logger.debug(f"Response: {response.json()}")
                else:
                    logger.error(f"❌ Ingest failed with HTTP {response.status_code}")
                    logger.error(f"Response: {response.text}")
        
        except Exception as e:
            logger.error(f"❌ Failed to forward to ingest: {e}", exc_info=True)
    
    def on_errors(self, errors):
        """
        Handle stream errors
        """
        logger.error(f"❌ Stream errors: {errors}")
    
    def on_connection_error(self):
        """
        Handle connection errors
        """
        logger.error("❌ Stream connection error!")
        self.disconnect()
    
    def on_request_error(self, status_code):
        """
        Handle HTTP errors from Twitter API
        """
        logger.error(f"❌ Twitter API error: HTTP {status_code}")
        
        if status_code == 420:
            # Rate limit hit - disconnect and wait
            logger.error("🚫 Rate limit exceeded! Disconnecting...")
            self.disconnect()
            return False
        
        return True  # Continue streaming


# Global singleton instance
_twitter_monitor: Optional[TwitterMonitorService] = None


def get_twitter_monitor() -> TwitterMonitorService:
    """
    Get or create the global TwitterMonitorService instance
    """
    global _twitter_monitor
    if _twitter_monitor is None:
        _twitter_monitor = TwitterMonitorService()
    return _twitter_monitor


async def start_twitter_monitoring():
    """
    Helper function to start Twitter monitoring (call from main.py)
    """
    monitor = get_twitter_monitor()
    await monitor.start_monitoring()


async def stop_twitter_monitoring():
    """
    Helper function to stop Twitter monitoring
    """
    monitor = get_twitter_monitor()
    await monitor.stop_monitoring()
