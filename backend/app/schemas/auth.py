from pydantic import BaseModel, ConfigDict, EmailStr, Field


class StrictModel(BaseModel):
    model_config = ConfigDict(
        str_strip_whitespace=True,
        extra="forbid",
        populate_by_name=True,
    )


class SignUpRequest(StrictModel):
    first_name: str = Field(alias="firstName", min_length=2, max_length=50)
    last_name: str = Field(alias="lastName", min_length=2, max_length=50)
    email: EmailStr
    phone: str = Field(min_length=7, max_length=30)
    dial_code: str = Field(alias="dialCode", min_length=1, max_length=8)
    phone_country: str = Field(alias="phoneCountry", min_length=2, max_length=2)
    country: str | None = Field(default=None, max_length=80)
    password: str = Field(min_length=8, max_length=128)


class LoginRequest(StrictModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class ForgotPasswordRequest(StrictModel):
    email: EmailStr


class ResetPasswordRequest(StrictModel):
    token: str = Field(min_length=10, max_length=256)
    password: str = Field(min_length=8, max_length=128)


class UserPublic(StrictModel):
    id: str
    first_name: str = Field(alias="firstName")
    last_name: str = Field(alias="lastName")
    email: EmailStr
    phone: str
    dial_code: str = Field(alias="dialCode")
    phone_country: str = Field(alias="phoneCountry")
    country: str = ""
    created_at: str = Field(alias="createdAt")


class AuthResponse(StrictModel):
    user: UserPublic


class MessageResponse(StrictModel):
    message: str


class ForgotPasswordResponse(StrictModel):
    message: str
    token: str
    email: EmailStr
