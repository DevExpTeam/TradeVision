import streamlit as st
from dotenv import load_dotenv
from google.cloud.firestore import Client
import firebase_admin
from firebase_admin import credentials, firestore
import os
import json
import pandas as pd

load_dotenv()


def initialize_firebase() -> Client:
    if not firebase_admin._apps:
        firebase_service_account = os.getenv('FIREBASE_SERVICE_ACCOUNT')
        
        if firebase_service_account:
            # Local development with explicit credentials
            cred = credentials.Certificate(
                json.loads(firebase_service_account)
            )
        else:
            # Running on Cloud Run, use default credentials
            cred = credentials.ApplicationDefault()
            
        firebase_admin.initialize_app(cred)
    return firestore.client()


st.set_page_config(page_title="Breakout Playground", layout='wide')
col1, col2, col3 = st.columns(3)

with col1:
    price_filter = st.number_input("Min premium (100 shares)", min_value=100, value=100)
    
with col2:
    volume_filter = st.number_input("Min volume", min_value=10, value=10)
    
with col3:
    open_interest_filter = st.number_input("Min open interest", min_value=10, value=10)


db = initialize_firebase()
records = (
    db.collection('options_finder')
    .where('mid_price', '>=', price_filter / 100)
    .where('volume', '>=', volume_filter)
    .where('open_interest', '>=', open_interest_filter)
    .get()
)
df = pd.DataFrame([record.to_dict() for record in records])
percent_series = ((df["strike_price"] - df["underlying_price"]) / df["underlying_price"] * 100).round(2)
df["strike_price"] = df["strike_price"].astype(str) + "(+" + percent_series.astype(str) + "%)"
df["premium (100 shares)"] = (df["mid_price"] * 100).round(1)
df["score"] = percent_series * df["mid_price"]
df.sort_values("mid_price", ascending=False)

df = df[[
    "underlying", 
    "underlying_price",
    "strike_price", 
    "expiration_date", 
    "contract_type", 
    "premium (100 shares)",
    "volume", 
    "open_interest", 
    "break_even_price"
]]

st.dataframe(df)
