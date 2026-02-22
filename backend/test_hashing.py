from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

try:
    hash = pwd_context.hash("password123")
    print(f"Hash successfully created: {hash}")
    verify = pwd_context.verify("password123", hash)
    print(f"Verification: {verify}")
except Exception as e:
    print(f"Error: {e}")
    import traceback
    traceback.print_exc()
