"""Migration guide for the post-quantum wallet auditor.

The guide is plain reference text. Every step is performed by the user in a
wallet; the helper only shows the order and the tools to look at.
"""

from __future__ import annotations

from dataclasses import dataclass, field


@dataclass
class MigrationStep:
    """One step of the migration guide."""

    step: int
    description: str
    tools: list[str] = field(default_factory=list)


class MigrationGuide:
    """Serves the migration guide used by the UI."""

    def get_migration_steps(self) -> list[MigrationStep]:
        """Return the migration steps in reading order."""
        return [
            MigrationStep(
                step=1,
                description=(
                    "List every address you control and note the balance and the "
                    "last activity for each one."
                ),
                tools=["This scanner", "Block explorer"],
            ),
            MigrationStep(
                step=2,
                description=(
                    "Classify the addresses by type. Legacy addresses carry the "
                    "largest exposure because the key is revealed on spend."
                ),
                tools=["This scanner", "Wallet address details"],
            ),
            MigrationStep(
                step=3,
                description=(
                    "Create a post-quantum wallet and write the recovery phrase on "
                    "paper. Keep the paper offline."
                ),
                tools=["Post-quantum wallet", "Paper and pen"],
            ),
            MigrationStep(
                step=4,
                description=(
                    "Move the long-term balance first and keep a small spending "
                    "balance in a separate hot wallet."
                ),
                tools=["Hardware wallet", "Post-quantum wallet"],
            ),
            MigrationStep(
                step=5,
                description=(
                    "Re-scan the new addresses and confirm that each one reports "
                    "the PostQuantum type."
                ),
                tools=["This scanner"],
            ),
            MigrationStep(
                step=6,
                description=(
                    "Repeat the check after each wallet release and after any "
                    "change to the address list."
                ),
                tools=["Release notes", "This scanner"],
            ),
        ]
