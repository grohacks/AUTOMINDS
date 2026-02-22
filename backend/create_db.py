import mysql.connector

try:
    mydb = mysql.connector.connect(
        host="localhost",
        user="root",
        password="root" # Assuming root/root as per plan, adjust if needed
    )

    mycursor = mydb.cursor()

    mycursor.execute("CREATE DATABASE IF NOT EXISTS ehr_system")

    print("Database 'ehr_system' checked/created successfully.")
except Exception as e:
    print(f"Error creating database: {e}")
