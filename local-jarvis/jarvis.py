import sys
import os
import subprocess
import time
import datetime
import pyttsx3
import speech_recognition as sr
import ollama

# ----------------------------------------------------
# 1. INITIALIZE TEXT-TO-SPEECH (TTS)
# ----------------------------------------------------
print("Initializing Jarvis speech engine...")
try:
    engine = pyttsx3.init()
    voices = engine.getProperty('voices')
    # Use voices[0] for male, voices[1] for female (if available)
    if len(voices) > 0:
        engine.setProperty('voice', voices[0].id)
    engine.setProperty('rate', 185)  # Moderate speaking speed
except Exception as e:
    print(f"Warning: Could not initialize voice engine. Running in text-only mode. Details: {e}")
    engine = None

def speak(text):
    """Prints and speaks the output text."""
    print(f"\nJarvis: {text}")
    if engine:
        engine.say(text)
        engine.runAndWait()

# ----------------------------------------------------
# 2. LOCAL SYSTEM ACTIONS (THE "JARVIS" CONTROLS)
# ----------------------------------------------------
def execute_system_action(command):
    """
    Checks if the command corresponds to a local system action.
    Returns True if handled, False if it needs the LLM brain.
    """
    cmd_clean = command.lower().strip()
    
    # 1. Open Notepad
    if "open notepad" in cmd_clean or "launch notepad" in cmd_clean:
        speak("Opening Notepad, sir.")
        subprocess.Popen("notepad.exe")
        return True
        
    # 2. Open Calculator
    elif "open calculator" in cmd_clean or "launch calculator" in cmd_clean:
        speak("Opening Calculator.")
        subprocess.Popen("calc.exe")
        return True
        
    # 3. Check Current Time
    elif "what time is it" in cmd_clean or "current time" in cmd_clean:
        now = datetime.datetime.now().strftime("%I:%M %p")
        speak(f"The current time is {now}, sir.")
        return True
        
    # 4. Check Current Date
    elif "what day is it" in cmd_clean or "today's date" in cmd_clean or "current date" in cmd_clean:
        today = datetime.datetime.now().strftime("%A, %B %d, %Y")
        speak(f"Today is {today}, sir.")
        return True
        
    # 5. Open Web Browser
    elif "open browser" in cmd_clean or "open chrome" in cmd_clean:
        speak("Launching your browser, sir.")
        # Opens default browser
        os.system("start https://www.google.com")
        return True
        
    # 6. Exit/Goodbye
    elif "goodbye" in cmd_clean or "exit" in cmd_clean or "shutdown jarvis" in cmd_clean:
        speak("Shutting down systems. Goodbye, sir.")
        sys.exit(0)
        
    return False

# ----------------------------------------------------
# 3. SPEECH-TO-TEXT (STT) INPUT
# ----------------------------------------------------
def listen():
    """Captures microphone input and converts it to text."""
    recognizer = sr.Recognizer()
    
    # Adjust sensitivity thresholds
    recognizer.dynamic_energy_threshold = True
    
    with sr.Microphone() as source:
        print("\n--- Listening (Speak now) ---")
        recognizer.adjust_for_ambient_noise(source, duration=0.8)
        try:
            # Listens for up to 5 seconds of silence, limit phrase to 8 seconds
            audio = recognizer.listen(source, timeout=6, phrase_time_limit=10)
            print("Processing speech...")
            # We use Google's free API for quick transcription. 
            # In a 100% offline scenario, we can substitute this with Faster-Whisper.
            query = recognizer.recognize_google(audio)
            print(f"You said: \"{query}\"")
            return query
        except sr.WaitTimeoutError:
            return None
        except sr.UnknownValueError:
            # Silent or unrecognized audio
            return None
        except Exception as e:
            print(f"Speech recognition error: {e}")
            return None

# ----------------------------------------------------
# 4. OLLAMA LOCAL BRAIN
# ----------------------------------------------------
def query_local_brain(prompt):
    """Sends prompt to the local Ollama LLM."""
    try:
        response = ollama.chat(
            model='qwen2.5:1.5b',
            messages=[
                {
                    'role': 'system', 
                    'content': 'You are Jarvis, a highly intelligent, helpful, and polite AI assistant. '
                               'You run locally on the user\'s machine. Keep your answers brief, conversational, '
                               'and address the user as "sir" or "ma\'am" where appropriate.'
                },
                {'role': 'user', 'content': prompt}
            ]
        )
        return response['message']['content']
    except Exception as e:
        return f"Error communicating with local brain: {str(e)}"

# ----------------------------------------------------
# 5. MAIN AGENT LOOP
# ----------------------------------------------------
def main():
    speak("Jarvis online. Core systems active. I am listening.")
    
    while True:
        # Step A: Listen to user voice
        user_voice_input = listen()
        
        if not user_voice_input:
            # Loop again if nothing heard
            continue
            
        # Step B: Check for local system action execution
        action_executed = execute_system_action(user_voice_input)
        
        # Step C: If it's not a local shortcut, use the LLM brain to answer
        if not action_executed:
            response_text = query_local_brain(user_voice_input)
            speak(response_text)

if __name__ == "__main__":
    main()
