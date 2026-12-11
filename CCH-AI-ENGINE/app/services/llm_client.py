import os
import time
import datetime
import logging
from typing import List, Dict, Any, Optional, Tuple
import httpx
from app.core.config import settings

logger = logging.getLogger("cch_ai_engine.llm")

AUTH_ERROR_COOLDOWN_SECONDS = 300.0  # 5 menit cooldown untuk key 401/402/403 agar tidak retry loop sia-sia


class LLMClient:
    """
    Arsitektur 3-TIER AI Mutual Backup (Saling Bantu & Saling Backup Otomatis) - CCH AI Engine:
    --------------------------------------------------------------------------------------------
    - TIER 1 (Front-Line Gemini Cluster):
      * Tier 1A (Gemini Aktif - GEMINI-API-KEYS1.txt / Project 'CCH efendi' 547300869594):
        GEMINI_API_KEY + gemini-3.5-flash-lite / gemini-flash-lite-latest / gemini-flash-latest
      * Tier 1B (Gemini #Cadangan 1):
        GEMINI_BACKUP_API_KEY + gemini-3.5-flash-lite / gemini-3.6-flash
    - TIER 2 (Secondary Cloud & On-Premise Backup - Mistral AI):
      * Mistral AI (MISTRAL_API_KEY + mistral-small-latest)
    - TIER 3 (Tertiary Backup & Safety Net - OpenAI / 9Router / DeepSeek / Ollama / Rule-Based NLU):
      * OpenAI (OPENAI_API_KEY + OPENAI_MODEL) -> 9Router -> DeepSeek -> Local Ollama -> Rule-Based NLU
    """

    def __init__(self):
        self.gemini_key = settings.GEMINI_API_KEY
        self.gemini_model = settings.GEMINI_MODEL
        self.gemini_backup_key = settings.GEMINI_BACKUP_API_KEY
        self.gemini_backup_model = settings.GEMINI_BACKUP_MODEL
        self.mistral_key = settings.MISTRAL_API_KEY
        self.mistral_model = settings.MISTRAL_MODEL
        self.openai_key = settings.OPENAI_API_KEY
        self.openai_model = settings.OPENAI_MODEL
        self.deepseek_key = settings.DEEPSEEK_API_KEY
        self.deepseek_model = settings.DEEPSEEK_MODEL
        self.nine_router_key = settings.NINE_ROUTER_API_KEY
        self.nine_router_url = settings.NINE_ROUTER_URL
        self.ollama_url = settings.LOCAL_OLLAMA_URL
        self.ollama_model = settings.LOCAL_OLLAMA_MODEL
        self.primary = settings.PRIMARY_LLM_PROVIDER

        # Telemetry live status
        self.last_provider_used: str = "gemini"
        self.last_model_used: str = self.gemini_model
        self.last_key_tier: str = "TIER1A_PRIMARY_GEMINI (CCH POSIND 2)"
        self.total_live_calls: int = 0
        self.last_call_timestamp: Optional[str] = None
        # Smart Circuit Breaker: catat key/provider yg kena 401/402/403 (timestamp berakhirnya cooldown)
        self._dead_keys_until: Dict[str, float] = {}

    def _is_key_in_cooldown(self, api_key: str) -> bool:
        if not api_key:
            return True
        until = self._dead_keys_until.get(api_key, 0.0)
        if until > time.monotonic():
            return True
        if api_key in self._dead_keys_until:
            self._dead_keys_until.pop(api_key, None)
        return False

    def _mark_key_dead(self, api_key: str, reason: str) -> None:
        if not api_key:
            return
        self._dead_keys_until[api_key] = time.monotonic() + AUTH_ERROR_COOLDOWN_SECONDS
        masked = f"{api_key[:6]}...{api_key[-4:]}" if len(api_key) > 12 else "***"
        logger.warning(f"⚡ Circuit Breaker aktif untuk key {masked} ({reason}) — skip selama {int(AUTH_ERROR_COOLDOWN_SECONDS)}s")

    def _get_gemini_candidates(self) -> List[Tuple[str, str, str]]:
        """
        Menyusun urutan prioritas pasangan (api_key, model_name, tier_label) di dalam TIER 1 (Gemini Cluster):
        1. TIER 1A: Key Utama (GEMINI-API-KEYS1.txt - CCH efendi) + Model Utama (gemini-3.5-flash-lite)
        2. TIER 1A-Alt: Key Utama + gemini-flash-lite-latest
        3. TIER 1B: Key #Cadangan 1 + Model Utama (gemini-3.5-flash-lite)
        4. TIER 1B-Alt: Key #Cadangan 1 + Model #Cadangan 1 (gemini-3.6-flash)
        5. TIER 1A-Latest: Key Utama + gemini-flash-latest
        """
        candidates: List[Tuple[str, str, str]] = []
        primary_key = (self.gemini_key or "").strip()
        primary_model = (self.gemini_model or "gemini-3.5-flash-lite").strip()
        backup_key = (self.gemini_backup_key or "").strip()
        backup_model = (self.gemini_backup_model or "gemini-3.6-flash").strip()

        def _add(k: str, m: str, label: str):
            if k and m and (k, m) not in [(c[0], c[1]) for c in candidates]:
                candidates.append((k, m, label))

        if primary_key:
            _add(primary_key, primary_model, "TIER1A_PRIMARY_GEMINI")
            _add(primary_key, "gemini-flash-lite-latest", "TIER1A_GEMINI_FLASH_LITE_LATEST")
        if backup_key:
            _add(backup_key, primary_model, "TIER1B_CADANGAN1_PRIMARY_MODEL")
            _add(backup_key, backup_model, "TIER1B_CADANGAN1_GEMINI")
            _add(backup_key, "gemini-flash-lite-latest", "TIER1B_CADANGAN1_FLASH_LITE")
        if primary_key:
            _add(primary_key, backup_model, "TIER1A_PRIMARY_KEY_BACKUP_MODEL")
            _add(primary_key, "gemini-flash-latest", "TIER1A_GEMINI_FLASH_LATEST")

        return candidates

    def _record_success(self, provider: str, model: str, tier: str) -> None:
        self.last_provider_used = provider
        self.last_model_used = model
        self.last_key_tier = tier
        self.total_live_calls += 1
        self.last_call_timestamp = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    def get_telemetry(self) -> Dict[str, Any]:
        return {
            "architecture": "3-TIER_MUTUAL_FAILOVER",
            "primary_provider": self.primary,
            "active_gemini_model": self.gemini_model,
            "backup_gemini_model": self.gemini_backup_model,
            "has_primary_gemini_key": bool(self.gemini_key),
            "has_backup_gemini_key": bool(self.gemini_backup_key),
            "has_mistral_key": bool(self.mistral_key),
            "has_openai_key": bool(self.openai_key),
            "tiers": {
                "tier_1_primary": f"Google Gemini ({self.gemini_model} [CCH POSIND 2] + #Cadangan 1 {self.gemini_backup_model})",
                "tier_2_secondary": f"Mistral AI ({self.mistral_model})" if self.mistral_key else "Mistral AI (Nonaktif sementara)",
                "tier_3_tertiary": "Rule-Based NLU Safety Net" if not (self.openai_key or self.deepseek_key) else f"OpenAI ({self.openai_model}) + DeepSeek + Rule-Based NLU Safety Net",
            },
            "last_provider_used": self.last_provider_used,
            "last_model_used": self.last_model_used,
            "last_key_tier": self.last_key_tier,
            "total_live_calls": self.total_live_calls,
            "last_call_timestamp": self.last_call_timestamp,
        }

    def _build_providers_order(self) -> List[str]:
        """
        Urutan 3-Tier Mutual Backup:
        Default: TIER 1 (gemini) -> TIER 2 (mistral) -> TIER 3 (openai -> deepseek -> ollama)
        """
        providers_to_try = [self.primary]
        tier_order = ["gemini", "mistral", "openai", "deepseek"]
        if self.primary == "ollama" or os.getenv("ENABLE_LOCAL_OLLAMA", "false").lower() in ("true", "1", "yes"):
            tier_order.append("ollama")
        for p in tier_order:
            if p not in providers_to_try:
                providers_to_try.append(p)
        return providers_to_try

    async def generate_response(
        self,
        system_prompt: str,
        messages: List[Dict[str, str]],
        temperature: float = 0.45,
        max_tokens: int = 550
    ) -> str:
        """
        Generate chat response asynchronously across the 3-Tier AI Architecture.
        """
        for provider in self._build_providers_order():
            try:
                if provider == "gemini" and (self.gemini_key or self.gemini_backup_key):
                    res = await self._call_gemini(system_prompt, messages, temperature, max_tokens)
                    if res:
                        return res
                elif provider == "mistral" and self.mistral_key:
                    res = await self._call_mistral(system_prompt, messages, temperature, max_tokens)
                    if res:
                        return res
                elif provider == "openai" and self.openai_key:
                    res = await self._call_openai(system_prompt, messages, temperature, max_tokens)
                    if res:
                        return res
                elif provider == "deepseek" and self.deepseek_key:
                    res = await self._call_deepseek(system_prompt, messages, temperature, max_tokens)
                    if res:
                        return res
                elif provider == "ollama" and self.ollama_url:
                    res = await self._call_ollama(system_prompt, messages, temperature, max_tokens)
                    if res:
                        return res
            except Exception as e:
                logger.warning(f"3-Tier Async provider {provider} failed, failing over to next tier: {e}")
                continue

        logger.info("All cloud tiers unreachable; using Tier-3 Rule-based NLU safety net.")
        return self._generate_fallback(messages)

    def generate_response_sync(
        self,
        system_prompt: str,
        messages: List[Dict[str, str]],
        temperature: float = 0.45,
        max_tokens: int = 550
    ) -> Optional[str]:
        """
        Generate chat response synchronously across the 3-Tier AI Architecture:
        TIER 1 (Gemini Utama + Cadangan 1) -> TIER 2 (Mistral AI) -> TIER 3 (OpenAI / DeepSeek).
        """
        for provider in self._build_providers_order():
            try:
                if provider == "gemini" and (self.gemini_key or self.gemini_backup_key):
                    res = self._call_gemini_sync(system_prompt, messages, temperature, max_tokens)
                    if res:
                        return res
                elif provider == "mistral" and self.mistral_key:
                    res = self._call_mistral_sync(system_prompt, messages, temperature, max_tokens)
                    if res:
                        return res
                elif provider == "openai" and self.openai_key:
                    res = self._call_openai_sync(system_prompt, messages, temperature, max_tokens)
                    if res:
                        return res
                elif provider == "deepseek" and self.deepseek_key:
                    res = self._call_deepseek_sync(system_prompt, messages, temperature, max_tokens)
                    if res:
                        return res
            except Exception as e:
                logger.warning(f"3-Tier Sync provider {provider} failed, failing over to next tier: {e}")
                continue
        return None

    @staticmethod
    def _build_gemini_payload(
        system_prompt: str,
        messages: List[Dict[str, str]],
        temperature: float,
        max_tokens: int
    ) -> Dict[str, Any]:
        contents = []
        for m in messages:
            role = "user" if m.get("role") in ("user", "system") else "model"
            text_val = (m.get("content") or "").strip()
            if text_val:
                contents.append({
                    "role": role,
                    "parts": [{"text": text_val}]
                })
        if not contents:
            contents = [{"role": "user", "parts": [{"text": "Halo"}]}]

        return {
            "system_instruction": {
                "parts": [{"text": system_prompt}]
            },
            "contents": contents,
            "generationConfig": {
                "temperature": temperature,
                "maxOutputTokens": max_tokens
            }
        }

    async def _call_gemini(
        self,
        system_prompt: str,
        messages: List[Dict[str, str]],
        temperature: float,
        max_tokens: int
    ) -> Optional[str]:
        payload = self._build_gemini_payload(system_prompt, messages, temperature, max_tokens)
        candidates = self._get_gemini_candidates()

        async with httpx.AsyncClient(timeout=6.5) as client:
            for api_key, model_name, tier_label in candidates:
                if self._is_key_in_cooldown(api_key):
                    continue
                endpoint = f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent?key={api_key}"
                headers = {
                    "Content-Type": "application/json",
                    "X-goog-api-key": api_key,
                }
                try:
                    resp = await client.post(endpoint, headers=headers, json=payload)
                    if resp.status_code == 200:
                        data = resp.json()
                        cand_list = data.get("candidates", [])
                        if cand_list and "content" in cand_list[0]:
                            parts = cand_list[0]["content"].get("parts", [])
                            if parts and parts[0].get("text"):
                                text_out = parts[0]["text"].strip()
                                self._record_success("gemini", model_name, tier_label)
                                logger.info(f"[TIER-1 GEMINI LIVE] Answered via {model_name} ({tier_label})")
                                return text_out
                    elif resp.status_code in (401, 402, 403):
                        logger.warning(f"Tier-1 Gemini [{tier_label} / {model_name}] HTTP {resp.status_code}: {resp.text[:160]}")
                        self._mark_key_dead(api_key, f"HTTP {resp.status_code}")
                    else:
                        logger.warning(f"Tier-1 Gemini [{tier_label} / {model_name}] HTTP {resp.status_code}: {resp.text[:160]}")
                except Exception as e:
                    logger.warning(f"Tier-1 Gemini [{tier_label} / {model_name}] exception: {e}")
                    continue
        return None

    def _call_gemini_sync(
        self,
        system_prompt: str,
        messages: List[Dict[str, str]],
        temperature: float,
        max_tokens: int
    ) -> Optional[str]:
        payload = self._build_gemini_payload(system_prompt, messages, temperature, max_tokens)
        candidates = self._get_gemini_candidates()

        with httpx.Client(timeout=6.5) as client:
            for api_key, model_name, tier_label in candidates:
                if self._is_key_in_cooldown(api_key):
                    continue
                endpoint = f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent?key={api_key}"
                headers = {
                    "Content-Type": "application/json",
                    "X-goog-api-key": api_key,
                }
                try:
                    resp = client.post(endpoint, headers=headers, json=payload)
                    if resp.status_code == 200:
                        data = resp.json()
                        cand_list = data.get("candidates", [])
                        if cand_list and "content" in cand_list[0]:
                            parts = cand_list[0]["content"].get("parts", [])
                            if parts and parts[0].get("text"):
                                text_out = parts[0]["text"].strip()
                                self._record_success("gemini", model_name, tier_label)
                                logger.info(f"[TIER-1 GEMINI LIVE SYNC] Answered via {model_name} ({tier_label})")
                                return text_out
                    elif resp.status_code in (401, 402, 403):
                        logger.warning(f"Tier-1 Gemini Sync [{tier_label} / {model_name}] HTTP {resp.status_code}: {resp.text[:160]}")
                        self._mark_key_dead(api_key, f"HTTP {resp.status_code}")
                    else:
                        logger.warning(f"Tier-1 Gemini Sync [{tier_label} / {model_name}] HTTP {resp.status_code}: {resp.text[:160]}")
                except Exception as e:
                    logger.warning(f"Tier-1 Gemini Sync [{tier_label} / {model_name}] exception: {e}")
                    continue
        return None

    async def _call_mistral(
        self,
        system_prompt: str,
        messages: List[Dict[str, str]],
        temperature: float,
        max_tokens: int
    ) -> Optional[str]:
        if self._is_key_in_cooldown(self.mistral_key):
            return None
        api_messages = [{"role": "system", "content": system_prompt}]
        for m in messages:
            api_messages.append({"role": m.get("role", "user"), "content": m.get("content", "")})

        async with httpx.AsyncClient(timeout=6.5) as client:
            resp = await client.post(
                "https://api.mistral.ai/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {self.mistral_key}",
                    "Content-Type": "application/json"
                },
                json={
                    "model": self.mistral_model,
                    "messages": api_messages,
                    "temperature": temperature,
                    "max_tokens": max_tokens
                }
            )
            if resp.status_code == 200:
                data = resp.json()
                text_out = data["choices"][0]["message"]["content"].strip()
                self._record_success("mistral", self.mistral_model, "TIER2_MISTRAL_AI")
                logger.info(f"[TIER-2 MISTRAL LIVE] Answered via {self.mistral_model}")
                return text_out
            else:
                if resp.status_code in (401, 402, 403):
                    self._mark_key_dead(self.mistral_key, f"Mistral HTTP {resp.status_code}")
                logger.warning(f"Tier-2 Mistral error {resp.status_code}: {resp.text[:160]}")
                return None

    def _call_mistral_sync(
        self,
        system_prompt: str,
        messages: List[Dict[str, str]],
        temperature: float,
        max_tokens: int
    ) -> Optional[str]:
        api_messages = [{"role": "system", "content": system_prompt}]
        for m in messages:
            api_messages.append({"role": m.get("role", "user"), "content": m.get("content", "")})

        with httpx.Client(timeout=8.0) as client:
            resp = client.post(
                "https://api.mistral.ai/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {self.mistral_key}",
                    "Content-Type": "application/json"
                },
                json={
                    "model": self.mistral_model,
                    "messages": api_messages,
                    "temperature": temperature,
                    "max_tokens": max_tokens
                }
            )
            if resp.status_code == 200:
                data = resp.json()
                text_out = data["choices"][0]["message"]["content"].strip()
                self._record_success("mistral", self.mistral_model, "TIER2_MISTRAL_AI")
                logger.info(f"[TIER-2 MISTRAL LIVE SYNC] Answered via {self.mistral_model}")
                return text_out
            else:
                logger.warning(f"Tier-2 Mistral Sync error {resp.status_code}: {resp.text[:160]}")
                return None

    async def _call_openai(
        self,
        system_prompt: str,
        messages: List[Dict[str, str]],
        temperature: float,
        max_tokens: int
    ) -> Optional[str]:
        if self._is_key_in_cooldown(self.openai_key):
            return None
        api_messages = [{"role": "system", "content": system_prompt}]
        for m in messages:
            api_messages.append({"role": m.get("role", "user"), "content": m.get("content", "")})

        models_to_try = [self.openai_model]
        if "gpt-4o-mini" not in models_to_try:
            models_to_try.append("gpt-4o-mini")

        async with httpx.AsyncClient(timeout=6.5) as client:
            for model_name in models_to_try:
                if self._is_key_in_cooldown(self.openai_key):
                    break
                resp = await client.post(
                    "https://api.openai.com/v1/chat/completions",
                    headers={
                        "Authorization": f"Bearer {self.openai_key}",
                        "Content-Type": "application/json"
                    },
                    json={
                        "model": model_name,
                        "messages": api_messages,
                        "temperature": temperature,
                        "max_tokens": max_tokens
                    }
                )
                if resp.status_code == 200:
                    data = resp.json()
                    text_out = data["choices"][0]["message"]["content"].strip()
                    self._record_success("openai", model_name, "TIER3_OPENAI")
                    return text_out
                elif resp.status_code in (401, 402, 403):
                    self._mark_key_dead(self.openai_key, f"OpenAI HTTP {resp.status_code}")
                    break
        return None

    def _call_openai_sync(
        self,
        system_prompt: str,
        messages: List[Dict[str, str]],
        temperature: float,
        max_tokens: int
    ) -> Optional[str]:
        api_messages = [{"role": "system", "content": system_prompt}]
        for m in messages:
            api_messages.append({"role": m.get("role", "user"), "content": m.get("content", "")})

        models_to_try = [self.openai_model]
        if "gpt-4o-mini" not in models_to_try:
            models_to_try.append("gpt-4o-mini")

        with httpx.Client(timeout=8.0) as client:
            for model_name in models_to_try:
                resp = client.post(
                    "https://api.openai.com/v1/chat/completions",
                    headers={
                        "Authorization": f"Bearer {self.openai_key}",
                        "Content-Type": "application/json"
                    },
                    json={
                        "model": model_name,
                        "messages": api_messages,
                        "temperature": temperature,
                        "max_tokens": max_tokens
                    }
                )
                if resp.status_code == 200:
                    data = resp.json()
                    text_out = data["choices"][0]["message"]["content"].strip()
                    self._record_success("openai", model_name, "TIER3_OPENAI")
                    return text_out
        return None

    async def _call_deepseek(
        self,
        system_prompt: str,
        messages: List[Dict[str, str]],
        temperature: float,
        max_tokens: int
    ) -> Optional[str]:
        api_messages = [{"role": "system", "content": system_prompt}]
        for m in messages:
            api_messages.append({"role": m.get("role", "user"), "content": m.get("content", "")})

        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.post(
                "https://api.deepseek.com/chat/completions",
                headers={
                    "Authorization": f"Bearer {self.deepseek_key}",
                    "Content-Type": "application/json"
                },
                json={
                    "model": self.deepseek_model,
                    "messages": api_messages,
                    "temperature": temperature,
                    "max_tokens": max_tokens
                }
            )
            if resp.status_code == 200:
                data = resp.json()
                text_out = data["choices"][0]["message"]["content"].strip()
                self._record_success("deepseek", self.deepseek_model, "TIER3_DEEPSEEK")
                return text_out
            return None

    def _call_deepseek_sync(
        self,
        system_prompt: str,
        messages: List[Dict[str, str]],
        temperature: float,
        max_tokens: int
    ) -> Optional[str]:
        api_messages = [{"role": "system", "content": system_prompt}]
        for m in messages:
            api_messages.append({"role": m.get("role", "user"), "content": m.get("content", "")})

        with httpx.Client(timeout=8.0) as client:
            resp = client.post(
                "https://api.deepseek.com/chat/completions",
                headers={
                    "Authorization": f"Bearer {self.deepseek_key}",
                    "Content-Type": "application/json"
                },
                json={
                    "model": self.deepseek_model,
                    "messages": api_messages,
                    "temperature": temperature,
                    "max_tokens": max_tokens
                }
            )
            if resp.status_code == 200:
                data = resp.json()
                text_out = data["choices"][0]["message"]["content"].strip()
                self._record_success("deepseek", self.deepseek_model, "TIER3_DEEPSEEK")
                return text_out
            return None

    async def _call_ollama(
        self,
        system_prompt: str,
        messages: List[Dict[str, str]],
        temperature: float,
        max_tokens: int
    ) -> Optional[str]:
        api_messages = [{"role": "system", "content": system_prompt}]
        for m in messages:
            api_messages.append({"role": m.get("role", "user"), "content": m.get("content", "")})

        endpoint = f"{self.ollama_url.rstrip('/')}/chat/completions"
        async with httpx.AsyncClient(timeout=httpx.Timeout(8.0, connect=0.8)) as client:
            resp = await client.post(
                endpoint,
                headers={"Content-Type": "application/json"},
                json={
                    "model": self.ollama_model,
                    "messages": api_messages,
                    "temperature": temperature,
                    "max_tokens": max_tokens
                }
            )
            if resp.status_code == 200:
                data = resp.json()
                text_out = data["choices"][0]["message"]["content"].strip()
                self._record_success("ollama", self.ollama_model, "TIER3_LOCAL_OLLAMA")
                return text_out
            return None

    def _generate_fallback(self, messages: List[Dict[str, str]]) -> str:
        last_user_msg = ""
        for m in reversed(messages):
            if m.get("role") == "user":
                last_user_msg = m.get("content", "").lower()
                break

        if "resi" in last_user_msg or "pos" in last_user_msg:
            return (
                "Halo Sahabat Pos, terima kasih telah menghubungi Pos Indonesia. "
                "Untuk pelacakan nomor kiriman (resi), mohon pastikan nomor resi valid (contoh: POS123456789ID atau P2408290039578). "
                "Petugas Customer Care kami di UPT tujuan siap membantu investigasi fisik barang Anda."
            )
        elif "rusak" in last_user_msg or "pecah" in last_user_msg:
            return (
                "Mohon maaf mendalam atas kendala kiriman yang rusak. "
                "Pengaduan Anda dapat segera dicatat di sistem CCH. Mohon simpan foto fisik kemasan, isi kiriman, serta nomor barcode resi untuk pengajuan klaim ganti rugi."
            )
        elif "hilang" in last_user_msg:
            return (
                "Kami memohon maaf atas kiriman yang belum kunjung tiba. "
                "Tiket pengaduan kategori Kiriman Hilang/Tercecer akan segera dieskalasikan ke Bagian Pemeriksaan Operasional Regional untuk pelacakan manifest."
            )
        return (
            "Halo Sahabat Pos, Customer Service Virtual Pos Indonesia siap membantu kendala kiriman pos, "
            "informasi layanan pos kilat khusus, express, maupun tindak lanjut tiket pengaduan CCH Anda."
        )


llm_client = LLMClient()
