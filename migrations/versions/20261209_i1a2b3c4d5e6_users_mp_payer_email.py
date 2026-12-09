"""Add mp_payer_email to users (MercadoPago payer account email).

MercadoPago requires `payer_email` when creating a preapproval and validates it
against the account that pays. It may differ from the SwimCoach login email, so
store it separately and let the upgrade UI ask for it.

Revision ID: i1a2b3c4d5e6
Revises: h9d0e1f2a3b4
Create Date: 2026-12-09
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'i1a2b3c4d5e6'
down_revision: Union[str, Sequence[str], None] = 'h9d0e1f2a3b4'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "users",
        sa.Column("mp_payer_email", sa.String(length=255), nullable=True),
    )


def downgrade() -> None:
    op.drop_column("users", "mp_payer_email")
