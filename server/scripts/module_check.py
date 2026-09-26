"""Run real registered Java gates without silently ignoring integration requirements."""
from local import maven, environment, settings, app_env

if __name__ == "__main__":
    config = settings("cloudwing_test_backend")
    env = app_env(config)
    # Exercise the manual-start default independently of inherited shell overrides.
    env.pop("CLOUDWING_DEVELOPMENT_SMS_CODE_ENABLED", None)
    env.update(CLOUDWING_TEST_DB_URL=env["CLOUDWING_DB_URL"],
               CLOUDWING_TEST_DB_USERNAME=config["migration_user"],
               CLOUDWING_TEST_DB_PASSWORD=config["migration_password"])
    maven("verify", env=env)
