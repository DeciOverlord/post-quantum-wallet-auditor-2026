"""Read-only Bitcoin address auditor for the post-quantum helper.

The auditor inspects the address format only. It never touches a key, never
signs a transaction and never connects to a wallet.

The type check is a prefix heuristic. A production build would replace it with
an RPC or an indexer lookup.
"""

from __future__ import annotations

from dataclasses import dataclass

POST_QUANTUM_PREFIX = "pq1"
SEGWIT_PREFIX = "bc1q"


@dataclass
class AuditResult:
    """One address audit with the type and the risk reading."""

    address: str
    type: str
    risk_level: str
    notes: str


class AddressAuditor:
    """Classifies a Bitcoin address and reports the quantum exposure."""

    def audit_address(self, address: str) -> AuditResult:
        """Return the audit for one address.

        The type comes from the address prefix. An empty or unknown string
        returns the Unknown type instead of raising, so a bad form entry cannot
        break the window.
        """
        cleaned = address.strip()

        if not cleaned:
            return AuditResult(
                address="",
                type="Unknown",
                risk_level="unknown",
                notes=(
                    "No address given. Paste a mainnet address that starts "
                    "with 1, 3, bc1q or pq1."
                ),
            )

        lowered = cleaned.lower()

        if lowered.startswith(POST_QUANTUM_PREFIX):
            return AuditResult(
                address=cleaned,
                type="PostQuantum",
                risk_level="none",
                notes=(
                    "Post-quantum address format. The signing key is built for "
                    "the newer scheme, so a Shor-style key recovery does not apply."
                ),
            )

        if lowered.startswith(SEGWIT_PREFIX):
            return AuditResult(
                address=cleaned,
                type="SegWit",
                risk_level="low",
                notes=(
                    "Native SegWit v0. The public key stays hashed until the coins "
                    "move, which is a smaller exposure window than a legacy address."
                ),
            )

        if cleaned.startswith("1"):
            return AuditResult(
                address=cleaned,
                type="Legacy",
                risk_level="high",
                notes=(
                    "P2PKH legacy address. The public key is revealed on the first "
                    "spend, and a revealed key is the case a quantum attack targets."
                ),
            )

        if cleaned.startswith("3"):
            return AuditResult(
                address=cleaned,
                type="P2SH",
                risk_level="medium",
                notes=(
                    "P2SH address. The redeem script stays hidden until a spend; "
                    "review the script type and the key age."
                ),
            )

        # TODO: replace with actual Bitcoin RPC / Fireblocks API
        return AuditResult(
            address=cleaned,
            type="Unknown",
            risk_level="unknown",
            notes=(
                "Format not recognised. Use a mainnet address that starts with "
                "1, 3, bc1q or pq1."
            ),
        )
