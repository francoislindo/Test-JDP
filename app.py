import os
import base64
from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
from werkzeug.utils import secure_filename
from anthropic import Anthropic
from dotenv import load_dotenv
import mimetypes

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)

# Configuration
app.config['MAX_CONTENT_LENGTH'] = int(os.getenv('MAX_CONTENT_LENGTH', 16 * 1024 * 1024))  # 16MB max
app.config['UPLOAD_FOLDER'] = 'uploads'
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}

# Initialize Anthropic client
anthropic_api_key = os.getenv('ANTHROPIC_API_KEY')
if not anthropic_api_key:
    print("WARNING: ANTHROPIC_API_KEY not set. Please set it in your .env file.")
    client = None
else:
    client = Anthropic(api_key=anthropic_api_key)

def allowed_file(filename):
    """Check if the file extension is allowed"""
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def get_image_media_type(filename):
    """Get the media type for the image"""
    mime_type, _ = mimetypes.guess_type(filename)
    if mime_type and mime_type.startswith('image/'):
        return mime_type
    # Default to jpeg if we can't determine
    return 'image/jpeg'

@app.route('/')
def index():
    """Serve the main page"""
    return render_template('index.html')

@app.route('/solve', methods=['POST'])
def solve_math_problem():
    """
    Endpoint to solve a math problem from an uploaded image
    """
    if not client:
        return jsonify({
            'error': 'API key not configured. Please set ANTHROPIC_API_KEY in your .env file.'
        }), 500

    # Check if image was uploaded
    if 'image' not in request.files:
        return jsonify({'error': 'No image file provided'}), 400

    file = request.files['image']

    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400

    if not allowed_file(file.filename):
        return jsonify({'error': 'Invalid file type. Allowed types: PNG, JPG, JPEG, GIF, WEBP'}), 400

    try:
        # Read and encode the image
        image_data = file.read()
        base64_image = base64.standard_b64encode(image_data).decode('utf-8')

        # Get the media type
        media_type = get_image_media_type(file.filename)

        # Create the message for Claude
        message = client.messages.create(
            model="claude-3-5-sonnet-20241022",
            max_tokens=2048,
            messages=[
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "image",
                            "source": {
                                "type": "base64",
                                "media_type": media_type,
                                "data": base64_image,
                            },
                        },
                        {
                            "type": "text",
                            "text": """Please analyze this image and solve any math problem(s) you see in it.

Provide your response in the following format:

1. First, identify the problem clearly
2. Then, solve it step-by-step, explaining each step in detail
3. Finally, provide the final answer

Be thorough and educational in your explanation so someone learning can understand each step."""
                        }
                    ],
                }
            ],
        )

        # Extract the response
        solution = message.content[0].text

        return jsonify({
            'success': True,
            'solution': solution
        })

    except Exception as e:
        print(f"Error processing request: {str(e)}")
        return jsonify({
            'error': f'Error processing image: {str(e)}'
        }), 500

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'api_configured': client is not None
    })

if __name__ == '__main__':
    # Ensure upload folder exists
    os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

    # Run the app
    port = int(os.getenv('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)
