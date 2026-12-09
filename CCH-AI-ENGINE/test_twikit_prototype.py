"""
🧪 TWIKIT Prototype Test Script
Test login, search, and data extraction

Author: Mama Anita & Sayang 💕
Date: December 8, 2026
"""

import asyncio
import os
from twikit import Client
from dotenv import load_dotenv

# Load environment
load_dotenv()

async def test_twikit():
    """Test TWIKIT login and search functionality"""
    
    print("🐦 TWIKIT Prototype Test Starting...")
    print("=" * 60)
    
    # Get credentials from env
    username = os.getenv("TWITTER_USERNAME", "@EfendiSugiV1")
    password = os.getenv("TWITTER_PASSWORD", "A13juni1999#")
    
    print(f"📝 Username: {username}")
    print(f"🔐 Password: {'*' * len(password)}")
    print()
    
    try:
        # Step 1: Initialize client
        print("⏳ Step 1: Initializing TWIKIT client...")
        client = Client('en-US')
        print("✅ Client initialized!")
        print()
        
        # Step 2: Login
        print("⏳ Step 2: Logging in to Twitter...")
        print("   (This might take 10-30 seconds...)")
        
        await client.login(
            auth_info_1=username.replace('@', ''),  # Try without @ symbol
            password=password
        )
        
        print("✅ Login successful!")
        print(f"   Logged in as: {username}")
        print()
        
        # Step 3: Save cookies (for reuse)
        print("⏳ Step 3: Saving session cookies...")
        client.save_cookies('twitter_cookies.json')
        print("✅ Cookies saved to: twitter_cookies.json")
        print()
        
        # Step 4: Search tweets
        print("⏳ Step 4: Searching for test tweets...")
        search_query = "PosIndonesia"
        print(f"   Query: {search_query}")
        
        tweets = await client.search_tweet(
            search_query,
            product='Latest',
            count=5
        )
        
        print(f"✅ Found {len(tweets)} tweets!")
        print()
        
        # Step 5: Display results
        print("📊 Tweet Results:")
        print("=" * 60)
        
        for i, tweet in enumerate(tweets, 1):
            print(f"\n🐦 Tweet #{i}:")
            print(f"   ID: {tweet.id}")
            print(f"   Author: @{tweet.user.screen_name} ({tweet.user.name})")
            print(f"   Created: {tweet.created_at}")
            print(f"   Text: {tweet.text[:100]}...")
            print(f"   Likes: {tweet.favorite_count} | Retweets: {tweet.retweet_count}")
            print(f"   URL: https://twitter.com/{tweet.user.screen_name}/status/{tweet.id}")
        
        print()
        print("=" * 60)
        print("🎉 TEST SUCCESSFUL! TWIKIT WORKING PERFECTLY!")
        print()
        
        # Step 6: Test data extraction
        print("⏳ Step 6: Testing data extraction format...")
        if tweets:
            sample_tweet = tweets[0]
            
            extracted_data = {
                'id': sample_tweet.id,
                'text': sample_tweet.text,
                'author_id': sample_tweet.user.id,
                'author_username': sample_tweet.user.screen_name,
                'author_name': sample_tweet.user.name,
                'created_at': str(sample_tweet.created_at),
                'likes': sample_tweet.favorite_count,
                'retweets': sample_tweet.retweet_count,
                'url': f'https://twitter.com/{sample_tweet.user.screen_name}/status/{sample_tweet.id}'
            }
            
            print("✅ Extracted data format:")
            import json
            print(json.dumps(extracted_data, indent=2, ensure_ascii=False))
        
        print()
        print("=" * 60)
        print("✅ ALL TESTS PASSED!")
        print("🎉 Ready to integrate with CCH AI Engine!")
        
    except Exception as e:
        print(f"❌ ERROR: {e}")
        import traceback
        traceback.print_exc()
        return False
    
    return True


if __name__ == "__main__":
    print()
    print("🚀 Starting TWIKIT Prototype Test...")
    print()
    
    success = asyncio.run(test_twikit())
    
    if success:
        print()
        print("✅ PROTOTYPE TEST COMPLETE!")
        print("💕 Mama & Sayang: TWIKIT is READY to use!")
    else:
        print()
        print("❌ Test failed. Check errors above.")
