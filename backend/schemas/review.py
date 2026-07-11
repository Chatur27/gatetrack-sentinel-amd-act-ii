from pydantic import BaseModel, ConfigDict, Field, field_validator


class ReviewDecisionInput(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    reviewer: str = Field(min_length=2, max_length=100)
    reason: str = Field(min_length=10, max_length=500)

    @field_validator("reason")
    @classmethod
    def reason_must_be_meaningful(cls, value: str) -> str:
        compact = "".join(ch.lower() for ch in value if ch.isalnum())
        if len(set(compact)) < 4:
            raise ValueError("Repeated characters are not evidence. Describe the specific control finding or review basis.")
        blocked = {"testreason", "placeholder", "demoreason", "because", "approved", "rejected"}
        if compact in blocked:
            raise ValueError("State the evidence supporting the action rather than using a placeholder.")
        return value
