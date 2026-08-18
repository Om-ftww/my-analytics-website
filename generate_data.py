import pandas as pd
import numpy as np
import random
from datetime import datetime, timedelta

def generate_realistic_sales_data(num_rows=5000, output_file='demo_sales_data.csv'):
    np.random.seed(42)
    
    # Categories
    products = ['DataLens Pro', 'DataLens Basic', 'Analytics Module', 'Cloud Storage 100GB', 'Cloud Storage 1TB', 'Enterprise Setup']
    regions = ['North America', 'Europe', 'Asia Pacific', 'Latin America', 'Middle East']
    channels = ['Direct Sales', 'Partner Network', 'Online Store', 'Referral']
    
    # Dates
    start_date = datetime(2023, 1, 1)
    dates = [start_date + timedelta(days=random.randint(0, 365*2)) for _ in range(num_rows)]
    
    # Generate columns
    data = {
        'Transaction_ID': [f"TXN-{random.randint(100000, 999999)}" for _ in range(num_rows)],
        'Date': dates,
        'Region': np.random.choice(regions, num_rows, p=[0.4, 0.3, 0.15, 0.1, 0.05]),
        'Product': np.random.choice(products, num_rows),
        'Sales_Channel': np.random.choice(channels, num_rows),
        'Quantity': np.random.randint(1, 20, size=num_rows),
    }
    
    df = pd.DataFrame(data)
    
    # Base prices
    prices = {
        'DataLens Pro': 199.99,
        'DataLens Basic': 49.99,
        'Analytics Module': 299.99,
        'Cloud Storage 100GB': 9.99,
        'Cloud Storage 1TB': 49.99,
        'Enterprise Setup': 999.99
    }
    
    # Calculate Revenue and Cost with some variance
    df['Unit_Price'] = df['Product'].map(prices) * np.random.uniform(0.9, 1.1, num_rows)
    df['Revenue'] = df['Quantity'] * df['Unit_Price']
    df['Cost'] = df['Revenue'] * np.random.uniform(0.3, 0.7, num_rows)
    df['Profit'] = df['Revenue'] - df['Cost']
    
    # Inject some missing values (~2% for certain columns to test profiling)
    mask = np.random.choice([True, False], size=num_rows, p=[0.02, 0.98])
    df.loc[mask, 'Region'] = np.nan
    
    mask = np.random.choice([True, False], size=num_rows, p=[0.01, 0.99])
    df.loc[mask, 'Profit'] = np.nan
    
    # Inject some outliers in quantity
    outlier_idx = np.random.choice(df.index, size=15)
    df.loc[outlier_idx, 'Quantity'] = np.random.randint(100, 500, size=15)
    
    # Save to CSV
    df.to_csv(output_file, index=False)
    print(f"Successfully generated {output_file} with {num_rows} rows.")

if __name__ == "__main__":
    generate_realistic_sales_data()
