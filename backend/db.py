import os

from dotenv import load_dotenv
from supabase import Client, create_client

load_dotenv()

SUPABASE_URL = os.environ["SUPABASE_URL"]
SUPABASE_KEY = os.environ["SUPABASE_SERVICE_ROLE_KEY"]

supabase = create_client(SUPABASE_URL, SUPABASE_KEY)


# login calls swap the client's token to the user's, so they get their own client
def auth_client() -> Client:
    return create_client(SUPABASE_URL, SUPABASE_KEY)
