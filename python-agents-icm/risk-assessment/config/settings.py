from pydantic_settings import (
    BaseSettings,
    SettingsConfigDict
)


class Settings(

    BaseSettings
):

    APP_NAME: str = (
        "ICM Risk Intelligence Agent"
    )

    APP_PORT: int = 9010

    KAFKA_BOOTSTRAP_SERVERS: str = (
        "localhost:9092"
    )

    CHANGE_REQUEST_TOPIC: str = (
        "change-requests"
    )

    RISK_ASSESSMENT_TOPIC: str = (
        "ai.risk.completed"
    )

    DLQ_TOPIC: str = (
        "risk-assessments-dlq"
    )

    MYSQL_URL: str = (
        "mysql+pymysql://root:1234@localhost:3306/icm_db"
    )

    GROQ_API_KEY: str

    GROQ_MODEL: str = (
        "openai/gpt-oss-20b"
    )

    MODEL_PATH: str = (
        "models/"
    )

    model_config = (
        SettingsConfigDict(
            env_file=".env",
            extra="ignore"
        )
    )


settings = Settings()