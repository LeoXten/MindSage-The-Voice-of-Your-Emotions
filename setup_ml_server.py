#!/usr/bin/env python3
"""
Setup script for ML Emotion Analysis Server
Run this script to start the ML server
"""

import subprocess
import sys
import os

def check_python_dependencies():
    """Check if required Python packages are installed"""
    required_packages = ['flask', 'flask_cors']  # Added flask_cors
    
    print("🔍 Checking Python dependencies...")
    
    for package in required_packages:
        try:
            __import__(package.replace('-', '_'))
            print(f"  ✓ {package}")
        except ImportError:
            print(f"  ✗ {package} - installing...")
            subprocess.check_call([sys.executable, "-m", "pip", "install", package])
    
    print("✅ All dependencies installed")

def start_ml_server():
    """Start the ML Flask server"""
    print("\n🚀 Starting ML Emotion Analysis Server...")
    print("📡 Server will run on: http://localhost:5001")
    print("🔗 API Endpoint: POST http://localhost:5001/analyze")
    print("\n📝 To test the server manually:")
    print("   curl -X POST http://localhost:5001/analyze \\")
    print("        -H 'Content-Type: application/json' \\")
    print("        -d '{\"text\": \"I feel happy today\"}'")
    print("\nPress Ctrl+C to stop the server\n")
    
    # Change to Text_model directory
    os.chdir('Text_model')
    
    # Start the Flask server
    subprocess.run([sys.executable, "app.py"])

def main():
    """Main setup function"""
    print("=" * 60)
    print("🤖 ML Emotion Analysis Server Setup")
    print("=" * 60)
    
    # Check if Text_model directory exists
    if not os.path.exists('Text_model'):
        print("❌ Error: Text_model directory not found!")
        print("Please make sure the Text_model folder is in the project root.")
        return
    
    # Check for required ML model files
    required_files = ['model_logic.py', 'emotion_model.pkl', 'vectorizer.pkl']
    missing_files = []
    
    for file in required_files:
        if not os.path.exists(f'Text_model/{file}'):
            missing_files.append(file)
    
    if missing_files:
        print(f"❌ Missing ML model files: {', '.join(missing_files)}")
        print("Please make sure all required model files are in the Text_model folder.")
        return
    
    # Check and install dependencies
    check_python_dependencies()
    
    # Start server
    try:
        start_ml_server()
    except KeyboardInterrupt:
        print("\n\n👋 ML server stopped")
    except Exception as e:
        print(f"❌ Error starting ML server: {e}")

if __name__ == "__main__":
    main()