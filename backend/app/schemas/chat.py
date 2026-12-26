from pydantic import BaseModel, ConfigDict, Field


class StrictModel(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")


class MessageIn(StrictModel):
    content: str = Field(min_length=1, max_length=2000)


class MessageOut(StrictModel):
    id: str
    roomId: str
    userId: str
    senderName: str
    content: str
    createdAt: str


class MessageListResponse(StrictModel):
    messages: list[MessageOut]
