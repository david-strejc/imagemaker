from flask import Flask, render_template, request, redirect, url_for, jsonify
import math
import anthropic
from dotenv import load_dotenv
import os

# Load environment variables
load_dotenv()

class Pagination:
    """Simple pagination class"""
    def __init__(self, items, page, per_page, total):
        self.items = items
        self.page = page
        self.per_page = per_page
        self.total = total

    @property
    def pages(self):
        return int(math.ceil(self.total / float(self.per_page)))

    @property
    def has_prev(self):
        return self.page > 1

    @property
    def has_next(self):
        return self.page < self.pages

    @property
    def prev_num(self):
        return self.page - 1

    @property
    def next_num(self):
        return self.page + 1

    def iter_pages(self, left_edge=2, left_current=2, right_current=5, right_edge=2):
        last = 0
        for num in range(1, self.pages + 1):
            if (num <= left_edge or 
                (num > self.page - left_current - 1 and 
                 num < self.page + right_current) or 
                num > self.pages - right_edge):
                if last + 1 != num:
                    yield None
                yield num
                last = num
import replicate
import os
import re
import requests
from datetime import datetime
from werkzeug.utils import secure_filename

app = Flask(__name__)
app.config['UPLOAD_FOLDER'] = 'static/images'
app.config['ALLOWED_EXTENSIONS'] = {'jpg', 'jpeg', 'png'}

# Ensure upload folder exists
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

def sanitize_filename(prompt):
    """Sanitize prompt to create safe filename"""
    # Remove special characters and whitespace
    sanitized = re.sub(r'[^\w\-_\.]', '_', prompt)[:50]
    # Add timestamp first for sorting
    timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
    return f"{timestamp}_{sanitized}.jpg"

@app.route('/create-prompt', methods=['POST'])
def create_prompt():
    data = request.get_json()
    user_prompt = data.get('prompt', '')
    
    client = anthropic.Anthropic(
        api_key=os.getenv('ANTHROPIC_API_KEY')
    )
    
    try:
        message = client.messages.create(
            model="claude-3-5-sonnet-20241022",
            max_tokens=1024,
            messages=[
                {
                    "role": "user", 
                    "content": f"Create a detailed and descriptive prompt for an AI image generator based on this input: {user_prompt}. IMPORTANT - ONLY RESPOND WITH PROMPT ITSELF. The prompt should be vivid, descriptive, and optimized for generating high-quality images. Include details about style, composition, lighting, and any other relevant artistic elements."
                }
            ]
        )
        return jsonify({'prompt': message.content[0].text})
    except Exception as e:
        print(f"Error generating prompt: {e}")
        return jsonify({'error': str(e)}), 500

def get_paginated_images():
    """Helper function to get paginated images"""
    per_page = 12
    page = request.args.get('page', 1, type=int)
    
    # Get list of generated images sorted by timestamp
    all_images = []
    for filename in sorted(os.listdir(app.config['UPLOAD_FOLDER']), reverse=True):
        if filename.lower().endswith(('.jpg', '.jpeg', '.png')):
            # Extract prompt from filename (remove timestamp and extension)
            prompt_parts = filename.split('_')[1:]
            prompt = ' '.join('_'.join(prompt_parts).split('.')[:-1])
            
            all_images.append({
                'url': url_for('static', filename=f"images/{filename}"),
                'prompt': prompt
            })
    
    # Paginate the images
    total = len(all_images)
    start = (page - 1) * per_page
    end = start + per_page
    return Pagination(
        items=all_images[start:end],
        page=page,
        per_page=per_page,
        total=total
    )

@app.route('/', methods=['GET', 'POST'])
def index():
    if request.method == 'POST':
        prompt = request.form.get('prompt')
        if prompt:
            # Get and validate aspect ratio
            aspect_ratio = request.form.get('aspect_ratio', '16:9')
            valid_ratios = {'1:1', '4:3', '3:2', '16:9', '9:16'}
            if aspect_ratio not in valid_ratios:
                print(f"Warning: Invalid aspect ratio received: {aspect_ratio}")
                aspect_ratio = '3:2'  # fallback to default
            
            print(f"Generating image with aspect ratio: {aspect_ratio}")
            
            try:
                # Generate image using Replicate
                output = replicate.run(
                    "black-forest-labs/flux-1.1-pro-ultra",
                    input={
                        "raw": False,
                        "prompt": prompt,
                        "aspect_ratio": aspect_ratio,
                        "output_format": "jpg",
                        "safety_tolerance": 2,
                        "image_prompt_strength": 0.1
                    }
                )
                
                # Log the response and save the image
            except replicate.exceptions.ModelError as e:
                print(f"Model error: {e}")
                error_message = "This prompt was rejected due to potential NSFW content. Please try a different prompt."
                return render_template('index.html', error=error_message, images=get_paginated_images())
            except Exception as e:
                print(f"Unexpected error: {e}")
                error_message = "An unexpected error occurred. Please try again."
                return render_template('index.html', error=error_message, images=get_paginated_images())
            print(f"Replicate response type: {type(output)}")
            filename = sanitize_filename(prompt)
            print(f"Saving image as: {filename}")
            image_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
            
            # Download and save the image from FileOutput object
            with open(image_path, 'wb') as f:
                f.write(output.read())
            
            return redirect(url_for('index'))
    
    images = get_paginated_images()
    
    return render_template('index.html', images=images)

if __name__ == '__main__':
    app.run(port=35353,debug=True)
