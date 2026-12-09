"""
🤖 Twitter/X AI-Powered Parser Service - CCH AI Engine
======================================================
PT Pos Indonesia (Persero) - Customer Complaint Handling

Purpose:
    - Analyze tweets using LLM for complaint detection
    - Extract structured data: resi tracking number, sentiment, urgency
    - Determine if tweet is a valid customer complaint
    - Format output for /api/v1/social/ingest endpoint

AI Capabilities:
    - Sentiment Analysis: POSITIVE, NEUTRAL, NEGATIVE, VERY_NEGATIVE
    - Urgency Detection: P1_KRITIS, P2_TINGGI, P3_SEDANG, P4_RENDAH
    - Entity Extraction: tracking numbers, product names, locations
    - Language Detection: Indonesian & English support

Author: Mama Anita & Sayang (Mikhael) 💕
Date: November 30, 2026
Version: 1.0.0 - Initial Twitter Integration (Phase 1-2)
"""

import logging
import re
from typing import Optional, Dict, Any, List
from datetime import datetime, timezone
from enum import Enum

from app.services.llm_client import LLMClient

logger = logging.getLogger(__name__)


class ComplaintUrgency(str, Enum):
    """Urgency levels matching CCH system"""
    P1_KRITIS = "P1_KRITIS"      # Extreme urgency (viral complaints, angry customers)
    P2_TINGGI = "P2_TINGGI"      # High urgency (package lost/damaged)
    P3_SEDANG = "P3_SEDANG"      # Medium urgency (delivery delay)
    P4_RENDAH = "P4_RENDAH"      # Low urgency (general inquiries)


class SentimentType(str, Enum):
    """Sentiment analysis results"""
    POSITIVE = "POSITIVE"
    NEUTRAL = "NEUTRAL"
    NEGATIVE = "NEGATIVE"
    VERY_NEGATIVE = "VERY_NEGATIVE"


class TwitterParserService:
    """
    AI-powered Twitter complaint parser and classifier
    """
    
    def __init__(self):
        self.llm_client = LLMClient()
        logger.info("🤖 TwitterParserService initialized")
    
    async def analyze_tweet(self, tweet_data: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """
        Analyze a tweet to determine if it's a valid complaint
        
        Args:
            tweet_data: Raw tweet data from Twitter API
        
        Returns:
            Structured complaint data if valid, None otherwise
        """
        try:
            tweet_id = tweet_data.get("id")
            tweet_text = tweet_data.get("text", "")
            author_id = tweet_data.get("author_id")
            created_at = tweet_data.get("created_at")
            
            logger.info(f"🔍 Analyzing tweet {tweet_id}...")
            
            # Step 1: Quick pre-filter (save LLM costs)
            if not self._is_potential_complaint(tweet_text):
                logger.info(f"⏭️ Tweet {tweet_id} filtered out (not a complaint)")
                return None
            
            # Step 2: Extract tracking number (if exists)
            tracking_number = self._extract_tracking_number(tweet_text)
            
            # Step 3: AI-powered analysis
            analysis_result = await self._llm_analyze_complaint(tweet_text)
            
            if not analysis_result or not analysis_result.get("is_complaint"):
                logger.info(f"⏭️ Tweet {tweet_id} is not a valid complaint (AI decision)")
                return None
            
            # Step 4: Build structured complaint data
            complaint_data = {
                "source_platform": "twitter",
                "source_message_id": str(tweet_id),
                "chat_id": str(author_id),
                "full_name": tweet_data.get("author_username", f"Twitter User {author_id}"),
                "message_text": tweet_text,
                "tracking_number": tracking_number or analysis_result.get("tracking_number"),
                "sentiment": analysis_result.get("sentiment", "NEUTRAL"),
                "urgency": analysis_result.get("urgency", "P3_SEDANG"),
                "complaint_category": analysis_result.get("category", "PENGIRIMAN_TERLAMBAT"),
                "extracted_entities": analysis_result.get("entities", {}),
                "ai_summary": analysis_result.get("summary", ""),
                "timestamp": created_at or datetime.now(timezone.utc).isoformat(),
                "tweet_url": f"https://twitter.com/i/web/status/{tweet_id}"
            }
            
            logger.info(f"✅ Tweet {tweet_id} classified as complaint:")
            logger.info(f"   Urgency: {complaint_data['urgency']}")
            logger.info(f"   Sentiment: {complaint_data['sentiment']}")
            logger.info(f"   Category: {complaint_data['complaint_category']}")
            
            return complaint_data
            
        except Exception as e:
            logger.error(f"❌ Error analyzing tweet: {e}", exc_info=True)
            return None
    
    def _is_potential_complaint(self, text: str) -> bool:
        """
        Quick heuristic check before expensive LLM call
        """
        text_lower = text.lower()
        
        # Complaint keywords (Indonesian & English)
        complaint_keywords = [
            # Indonesian
            "komplain", "keluhan", "masalah", "hilang", "rusak", "telat", "lambat",
            "belum sampai", "tidak sampai", "dimana", "kapan sampai", "ga nyampe",
            "kenapa", "tolong", "bantuan", "kecewa", "marah", "parah",
            
            # English
            "complaint", "problem", "issue", "lost", "missing", "damaged", "late",
            "delayed", "not arrived", "where is", "when will", "help", "assist"
        ]
        
        # Question marks often indicate complaints
        has_question = "?" in text
        
        # Check for complaint keywords
        has_keyword = any(keyword in text_lower for keyword in complaint_keywords)
        
        # Check for negative sentiment words
        negative_words = ["ga", "gak", "tidak", "nggak", "belum", "never", "not", "no"]
        has_negative = any(word in text_lower for word in negative_words)
        
        return (has_keyword or (has_question and has_negative))
    
    def _extract_tracking_number(self, text: str) -> Optional[str]:
        """
        Extract PosIndonesia tracking/resi number from tweet
        
        Common formats:
        - XX000000000XX (2 letters + 9 digits + 2 letters)
        - 000000000000 (12 digits)
        """
        # Pattern 1: XX000000000XX (most common)
        pattern1 = r'\b[A-Z]{2}\d{9}[A-Z]{2}\b'
        match1 = re.search(pattern1, text.upper())
        if match1:
            return match1.group(0)
        
        # Pattern 2: 12-digit number
        pattern2 = r'\b\d{12}\b'
        match2 = re.search(pattern2, text)
        if match2:
            return match2.group(0)
        
        # Pattern 3: "resi" or "tracking" followed by number
        pattern3 = r'(?:resi|tracking|nomor)[:\s]+([A-Z0-9]{10,15})'
        match3 = re.search(pattern3, text, re.IGNORECASE)
        if match3:
            return match3.group(1).upper()
        
        return None
    
    async def _llm_analyze_complaint(self, text: str) -> Optional[Dict[str, Any]]:
        """
        Use LLM to deeply analyze tweet for complaint classification
        """
        prompt = f"""Anda adalah AI classifier untuk PT Pos Indonesia. Analisis tweet berikut dan tentukan apakah ini adalah keluhan customer yang valid.

TWEET:
{text}

TUGAS ANDA:
1. Tentukan apakah ini KELUHAN VALID tentang layanan Pos Indonesia
2. Jika YA, ekstrak informasi berikut:
   - sentiment: POSITIVE | NEUTRAL | NEGATIVE | VERY_NEGATIVE
   - urgency: P1_KRITIS | P2_TINGGI | P3_SEDANG | P4_RENDAH
   - category: PENGIRIMAN_TERLAMBAT | PAKET_HILANG | PAKET_RUSAK | LAYANAN_BURUK | LAINNYA
   - tracking_number: nomor resi (jika ada)
   - summary: ringkasan keluhan dalam 1 kalimat

KRITERIA KELUHAN VALID:
✅ Menyebutkan masalah dengan layanan Pos Indonesia
✅ Ada pertanyaan atau keluhan spesifik
✅ Sentimen negatif atau netral tapi ada masalah
✅ Ada permintaan bantuan atau informasi

BUKAN KELUHAN:
❌ Hanya mention tanpa konteks
❌ Promosi atau iklan
❌ Pujian murni tanpa kritik
❌ Spam atau bot

RESPONSE FORMAT (JSON only, no explanation):
{{
    "is_complaint": true/false,
    "sentiment": "NEGATIVE",
    "urgency": "P2_TINGGI",
    "category": "PENGIRIMAN_TERLAMBAT",
    "tracking_number": "XX123456789ID",
    "summary": "Customer complaint about delayed package",
    "entities": {{
        "location": "Jakarta",
        "product_type": "paket"
    }}
}}

RESPONSE:"""

        try:
            # Call LLM using the correct method signature
            response = await self.llm_client.generate_response(
                messages=[{"role": "user", "content": prompt}],
                temperature=0.3,  # Low temperature for consistent classification
                max_tokens=500
            )
            
            # Parse JSON response
            import json
            response_text = response.strip()
            
            # Extract JSON from response (handle markdown code blocks)
            if "```json" in response_text:
                response_text = response_text.split("```json")[1].split("```")[0].strip()
            elif "```" in response_text:
                response_text = response_text.split("```")[1].split("```")[0].strip()
            
            result = json.loads(response_text)
            
            return result
            
        except Exception as e:
            logger.error(f"❌ LLM analysis failed: {e}", exc_info=True)
            
            # Fallback to rule-based classification
            return {
                "is_complaint": self._is_potential_complaint(text),
                "sentiment": "NEUTRAL",
                "urgency": "P3_SEDANG",
                "category": "LAINNYA",
                "tracking_number": self._extract_tracking_number(text),
                "summary": text[:100],
                "entities": {}
            }


# Global singleton instance
_twitter_parser: Optional[TwitterParserService] = None


def get_twitter_parser() -> TwitterParserService:
    """
    Get or create the global TwitterParserService instance
    """
    global _twitter_parser
    if _twitter_parser is None:
        _twitter_parser = TwitterParserService()
    return _twitter_parser
