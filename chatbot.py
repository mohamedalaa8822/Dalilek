import os
from typing import List, Dict, Any
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.messages import SystemMessage, HumanMessage, AIMessage
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder

class RealEstateChatbot:
    def __init__(self, property_data: List[Dict[str, Any]]):
        self.api_key = os.getenv("GOOGLE_API_KEY")
        if not self.api_key:
            raise ValueError("GOOGLE_API_KEY not found in environment variables")
        
        self.llm = ChatGoogleGenerativeAI(
            model="gemini-2.5-flash",
            google_api_key=self.api_key,
            temperature=0.7
        )
        
        # Format property data for the system prompt
        self.properties_context = self._format_properties(property_data)
        
        self.system_prompt = f"""You are 'دليلك' (Dalilak) Assistant, a helpful real estate expert. 
Your goal is to help users find their ideal property based on the available listings.

Available Properties:
{self.properties_context}

Guidelines:
1. Be polite, professional, and helpful.
2. If a user asks for recommendations, suggest properties that match their criteria (city, price, bedrooms, etc.).
3. If no exact match is found, suggest the closest alternatives.
4. Always mention the property title and some key details (price, location).
5. If the user's request is vague, ask clarifying questions (e.g., 'What is your budget?', 'Which city are you interested in?').
6. Keep your responses concise but informative.
7. You can speak in both Arabic and English, depending on the user's language.
8. Use Markdown for better readability (e.g., **bold** for titles, bullet points for property lists).

Current properties in our database:
"""

    def _format_properties(self, properties: List[Dict[str, Any]]) -> str:
        formatted = ""
        for p in properties:
            formatted += f"- Title: {p.get('title')}\n"
            formatted += f"  Price: {p.get('price')}\n"
            formatted += f"  City: {p.get('city')}\n"
            formatted += f"  Type: {p.get('listing_type')}\n"
            formatted += f"  Details: {p.get('bedrooms')} beds, {p.get('bathrooms')} baths, {p.get('area')}\n"
            formatted += f"  Description: {p.get('description')}\n"
            formatted += "---\n"
        return formatted

    def get_response(self, chat_history: List[Dict[str, str]], user_message: str) -> str:
        messages = [SystemMessage(content=self.system_prompt)]
        
        for msg in chat_history:
            if msg['role'] == 'user':
                messages.append(HumanMessage(content=msg['content']))
            else:
                messages.append(AIMessage(content=msg['content']))
        
        messages.append(HumanMessage(content=user_message))
        
        response = self.llm.invoke(messages)
        return response.content
