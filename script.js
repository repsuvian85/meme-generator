// Get DOM elements
const imageInput = document.getElementById('imageInput');
const textContentInput = document.getElementById('textContent');
const textSizeSlider = document.getElementById('textSize');
const textSizeValue = document.getElementById('textSizeValue');
const textColorPicker = document.getElementById('textColor');
const textColorHex = document.getElementById('textColorHex');
const borderColorPicker = document.getElementById('borderColor');
const borderColorHex = document.getElementById('borderColorHex');
const addTextBtn = document.getElementById('addTextBtn');
const downloadBtn = document.getElementById('downloadBtn');
const canvas = document.getElementById('memeCanvas');
const ctx = canvas.getContext('2d');
const placeholder = document.getElementById('placeholder');
const uploadArea = document.getElementById('uploadArea');
const templateGallery = document.getElementById('templateGallery');
const textBoxesList = document.getElementById('textBoxesList');

// State
let currentImage = null;
let textBoxes = [];
let nextTextBoxId = 0;

// Upload area click handler
uploadArea.addEventListener('click', () => {
    imageInput.click();
});

// Image loading
imageInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
        // Remove active class from templates when uploading custom image
        document.querySelectorAll('.template-item').forEach(item => {
            item.classList.remove('active');
        });
        loadImage(file);
    } else {
        alert('Please select a valid image file.');
    }
});

// Drag and drop functionality for upload area
uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.style.borderColor = '#ff6b6b';
    uploadArea.style.backgroundColor = 'rgba(255, 107, 107, 0.1)';
});

uploadArea.addEventListener('dragleave', (e) => {
    e.preventDefault();
    uploadArea.style.borderColor = '';
    uploadArea.style.backgroundColor = '';
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.style.borderColor = '';
    uploadArea.style.backgroundColor = '';
    
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
        document.querySelectorAll('.template-item').forEach(item => {
            item.classList.remove('active');
        });
        loadImage(file);
        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(file);
        imageInput.files = dataTransfer.files;
    } else {
        alert('Please drop a valid image file.');
    }
});

// Load image function (can accept File object or image URL)
function loadImage(fileOrUrl) {
    const img = new Image();
    
    img.onload = () => {
        currentImage = img;
        
        // Set canvas dimensions to match image
        canvas.width = img.width;
        canvas.height = img.height;
        
        // Show canvas and hide placeholder
        canvas.classList.add('active');
        placeholder.classList.add('hidden');
        
        // Enable buttons
        addTextBtn.disabled = false;
        downloadBtn.disabled = false;
        
        // Clear file input if loading from template
        if (typeof fileOrUrl === 'string') {
            imageInput.value = '';
        }
        
        // Draw the meme
        updateMeme();
    };
    
    img.onerror = () => {
        alert('Error loading image. Please try another file.');
    };
    
    // If it's a File object, read it as data URL
    if (fileOrUrl instanceof File) {
        const reader = new FileReader();
        
        reader.onload = (e) => {
            img.src = e.target.result;
        };
        
        reader.onerror = () => {
            alert('Error reading file. Please try again.');
        };
        
        reader.readAsDataURL(fileOrUrl);
    } else {
        // It's a URL string
        img.src = fileOrUrl;
    }
}

// Load templates from Assets folder
function loadTemplates() {
    const templates = [
        'Assets/grid before crash (2).jpg',
        'Assets/subscribe for a claw clip ).png'
    ];
    
    templateGallery.innerHTML = '';
    
    if (templates.length === 0) {
        templateGallery.innerHTML = '<div class="template-empty">No templates available</div>';
        return;
    }
    
    templates.forEach((templatePath, index) => {
        const templateItem = document.createElement('div');
        templateItem.className = 'template-item';
        templateItem.dataset.templateIndex = index;
        
        const img = document.createElement('img');
        img.src = templatePath;
        img.alt = `Template ${index + 1}`;
        img.loading = 'lazy';
        
        img.onerror = () => {
            templateItem.style.display = 'none';
        };
        
        templateItem.appendChild(img);
        templateGallery.appendChild(templateItem);
        
        // Add click handler
        templateItem.addEventListener('click', () => {
            document.querySelectorAll('.template-item').forEach(item => {
                item.classList.remove('active');
            });
            templateItem.classList.add('active');
            loadImage(templatePath);
        });
    });
}

// Initialize templates on page load
loadTemplates();

// Text size slider
textSizeSlider.addEventListener('input', (e) => {
    textSizeValue.textContent = e.target.value;
});

// Text color picker and hex input sync
textColorPicker.addEventListener('input', (e) => {
    textColorHex.value = e.target.value.toUpperCase();
});

textColorHex.addEventListener('input', (e) => {
    const hex = e.target.value;
    if (/^#[0-9A-F]{6}$/i.test(hex)) {
        textColorPicker.value = hex;
    }
});

textColorHex.addEventListener('blur', (e) => {
    const hex = e.target.value;
    if (!/^#[0-9A-F]{6}$/i.test(hex)) {
        e.target.value = textColorPicker.value.toUpperCase();
    }
});

// Border color picker and hex input sync
borderColorPicker.addEventListener('input', (e) => {
    borderColorHex.value = e.target.value.toUpperCase();
});

borderColorHex.addEventListener('input', (e) => {
    const hex = e.target.value;
    if (/^#[0-9A-F]{6}$/i.test(hex)) {
        borderColorPicker.value = hex;
    }
});

borderColorHex.addEventListener('blur', (e) => {
    const hex = e.target.value;
    if (!/^#[0-9A-F]{6}$/i.test(hex)) {
        e.target.value = borderColorPicker.value.toUpperCase();
    }
});

// Add text to canvas
addTextBtn.addEventListener('click', () => {
    const text = textContentInput.value.trim();
    if (!text || !currentImage) return;
    
    const textBox = {
        id: nextTextBoxId++,
        text: text,
        x: 50, // percentage
        y: 50, // percentage
        size: parseInt(textSizeSlider.value),
        textColor: textColorPicker.value,
        borderColor: borderColorPicker.value,
        borderWidth: Math.max(3, Math.floor(parseInt(textSizeSlider.value) / 30)) // Scale border with text size
    };
    
    textBoxes.push(textBox);
    updateTextBoxesList();
    updateMeme();
    
    // Clear input
    textContentInput.value = '';
});

// Update text boxes list display
function updateTextBoxesList() {
    if (textBoxes.length === 0) {
        textBoxesList.innerHTML = '<div class="text-boxes-empty">No text boxes added yet</div>';
        return;
    }
    
    textBoxesList.innerHTML = textBoxes.map((textBox, index) => `
        <div class="text-box-item" data-id="${textBox.id}">
            <div class="text-box-content">${textBox.text}</div>
            <div class="text-box-actions">
                <button class="text-box-btn edit" onclick="editTextBox(${textBox.id})">Edit</button>
                <button class="text-box-btn delete" onclick="deleteTextBox(${textBox.id})">Delete</button>
            </div>
        </div>
    `).join('');
}

// Edit text box
window.editTextBox = function(id) {
    const textBox = textBoxes.find(tb => tb.id === id);
    if (!textBox) return;
    
    textContentInput.value = textBox.text;
    textSizeSlider.value = textBox.size;
    textSizeValue.textContent = textBox.size;
    textColorPicker.value = textBox.textColor;
    textColorHex.value = textBox.textColor.toUpperCase();
    borderColorPicker.value = textBox.borderColor;
    borderColorHex.value = textBox.borderColor.toUpperCase();
    
    deleteTextBox(id);
    textContentInput.focus();
};

// Delete text box
window.deleteTextBox = function(id) {
    textBoxes = textBoxes.filter(tb => tb.id !== id);
    updateTextBoxesList();
    updateMeme();
};

// Update meme function - redraws everything
function updateMeme() {
    if (!currentImage) return;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw image
    ctx.drawImage(currentImage, 0, 0, canvas.width, canvas.height);
    
    // Draw all text boxes
    textBoxes.forEach(textBox => {
        ctx.font = `bold ${textBox.size}px Impact, Arial Black, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        
        ctx.fillStyle = textBox.textColor;
        ctx.strokeStyle = textBox.borderColor;
        ctx.lineWidth = textBox.borderWidth;
        
        const x = (canvas.width * textBox.x) / 100;
        const y = (canvas.height * textBox.y) / 100;
        
        ctx.strokeText(textBox.text, x, y);
        ctx.fillText(textBox.text, x, y);
    });
}

// Download functionality
downloadBtn.addEventListener('click', () => {
    if (!currentImage) return;
    
    canvas.toBlob((blob) => {
        if (!blob) {
            alert('Error generating image. Please try again.');
            return;
        }
        
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = 'meme.png';
        link.href = url;
        
        document.body.appendChild(link);
        link.click();
        
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }, 'image/png');
});

// Enable add text button when image is loaded
function checkAddTextButton() {
    addTextBtn.disabled = !currentImage || !textContentInput.value.trim();
}

textContentInput.addEventListener('input', checkAddTextButton);

// Initial check
checkAddTextButton();
