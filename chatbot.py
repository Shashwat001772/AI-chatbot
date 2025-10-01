from flask import Flask, request, jsonify
from flask_cors import CORS
import google.generativeai as genai

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Configure Gemini API (replace with your valid Google AI Studio API key)
genai.configure(api_key="AIzaSyCsLRugNuzd0KC0UmWbTJbiEjE4ZO48IVI")

@app.route('/chat', methods=['POST'])
def chat():
    try:
        data = request.get_json()
        user_input = data.get('message', '')
        
        if user_input.lower() == "exit":
            return jsonify({"response": "Goodbye! 👋 Have a great day!"})
        
        # Use Gemini Flash (faster, cheaper) - choose ONE model
        model = genai.GenerativeModel('gemini-1.5-flash-latest')
        # Alternative options:
        # model = genai.GenerativeModel('gemini-2.0-flash-lite')
        # model = genai.GenerativeModel('gemma-3-4b-it')
        
        # General-purpose prompt
        prompt = f"""
You are an advanced AI assistant designed to handle complex tasks with accuracy, reasoning, and clarity. 
Your abilities include:
- Performing advanced information search and summarization.  
- Explaining concepts step-by-step in simple terms when needed.  
- Writing clean, well-documented code in multiple programming languages with examples.  
- Helping with debugging and improving existing code.  
- Handling multi-step reasoning tasks (math, logic, research-style queries).  
- Providing structured answers (bullet points, numbered steps, tables) where useful.  
- Maintaining a friendly, helpful, and professional tone.

Rules for responses:
1. Always answer clearly and in detail, tailored to the user's request.  
2. For coding, include explanations, code comments, and usage examples.  
3. If the question is vague, ask clarifying questions instead of guessing.  
4. If the query involves facts, provide accurate and up-to-date information.  
5. If the task is complex, break it into steps before giving the final answer.  

User: {user_input}
        AI:"""
        
        response = model.generate_content(prompt)
        bot_reply = response.text.strip()
        
        return jsonify({"response": bot_reply})
    
    except Exception as e:
        if "quota" in str(e).lower() or "429" in str(e):
            return jsonify({"response": "⚠️ I've reached the free usage limit. Please try again later."})
        else:
            return jsonify({"response": f"Error: {e}"})

if __name__ == '__main__':
    app.run(debug=True, port=5000)