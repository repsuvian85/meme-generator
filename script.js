// Get DOM elements
const imageInput = document.getElementById('imageInput');
const textContentInput = document.getElementById('textContent');
const textColorPicker = document.getElementById('textColor');
const textColorHex = document.getElementById('textColorHex');
const borderColorPicker = document.getElementById('borderColor');
const borderColorHex = document.getElementById('borderColorHex');
const addTextBtn = document.getElementById('addTextBtn');
const downloadBtn = document.getElementById('downloadBtn');
const canvas = document.getElementById('memeCanvas');
const ctx = canvas.getContext('2d');
const placeholder = document.getElementById('placeholder');
const templateGallery = document.getElementById('templateGallery');
const textBoxesList = document.getElementById('textBoxesList');

// Default text size
const DEFAULT_TEXT_SIZE = 150;

// State
let currentImage = null;
let textBoxes = [];
let nextTextBoxId = 0;
let selectedTextBox = null;
let isDragging = false;
let isResizing = false;
let dragStartX = 0;
let dragStartY = 0;
let resizeStartSize = 0;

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
    
    // Add upload card
    createUploadCard();
}

// Create upload card
function createUploadCard() {
    const uploadCard = document.createElement('div');
    uploadCard.className = 'template-item upload-card';
    
    const plusIcon = document.createElement('div');
    plusIcon.className = 'upload-plus-icon';
    plusIcon.textContent = '+';
    
    uploadCard.appendChild(plusIcon);
    templateGallery.appendChild(uploadCard);
    
    // Click handler
    uploadCard.addEventListener('click', () => {
        imageInput.click();
    });
    
    // Drag and drop handlers
    uploadCard.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadCard.style.borderColor = '#ff6b6b';
        uploadCard.style.backgroundColor = 'rgba(255, 107, 107, 0.1)';
    });
    
    uploadCard.addEventListener('dragleave', (e) => {
        e.preventDefault();
        uploadCard.style.borderColor = '';
        uploadCard.style.backgroundColor = '';
    });
    
    uploadCard.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadCard.style.borderColor = '';
        uploadCard.style.backgroundColor = '';
        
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
}

// Initialize templates on page load
loadTemplates();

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
        size: DEFAULT_TEXT_SIZE,
        textColor: textColorPicker.value,
        borderColor: borderColorPicker.value,
        borderWidth: Math.max(3, Math.floor(DEFAULT_TEXT_SIZE / 30)) // Scale border with text size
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
        
        // Draw bounding box for selected text
        if (selectedTextBox && selectedTextBox.id === textBox.id) {
            drawTextBoundingBox(textBox, x, y);
        }
    });
}

// Draw bounding box around selected text
function drawTextBoundingBox(textBox, x, y) {
    ctx.font = `bold ${textBox.size}px Impact, Arial Black, sans-serif`;
    const metrics = ctx.measureText(textBox.text);
    const textWidth = metrics.width;
    const textHeight = textBox.size;
    
    const padding = 10;
    const boxX = x - textWidth / 2 - padding;
    const boxY = y - padding;
    const boxWidth = textWidth + padding * 2;
    const boxHeight = textHeight + padding * 2;
    
    // Draw white outline
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
    
    // Draw corner handles (white dots) - much larger for easier clicking
    const handleRadius = 18;
    const corners = [
        { x: boxX, y: boxY, name: 'topLeft' },
        { x: boxX + boxWidth, y: boxY, name: 'topRight' },
        { x: boxX, y: boxY + boxHeight, name: 'bottomLeft' },
        { x: boxX + boxWidth, y: boxY + boxHeight, name: 'bottomRight' }
    ];
    
    corners.forEach(corner => {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(corner.x, corner.y, handleRadius, 0, Math.PI * 2);
        ctx.fill();
        
        // Add black outline to dots for visibility
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 3;
        ctx.stroke();
    });
    
    // Store bounding box info for interaction
    textBox.boundingBox = {
        x: boxX,
        y: boxY,
        width: boxWidth,
        height: boxHeight,
        corners,
        handleRadius
    };
}

// Get mouse position relative to canvas
function getCanvasMousePos(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY
    };
}

// Check if mouse is over text
function getTextBoxAtPosition(x, y) {
    for (let i = textBoxes.length - 1; i >= 0; i--) {
        const textBox = textBoxes[i];
        const textX = (canvas.width * textBox.x) / 100;
        const textY = (canvas.height * textBox.y) / 100;
        
        ctx.font = `bold ${textBox.size}px Impact, Arial Black, sans-serif`;
        const metrics = ctx.measureText(textBox.text);
        const textWidth = metrics.width;
        const textHeight = textBox.size;
        
        const padding = 10;
        const boxX = textX - textWidth / 2 - padding;
        const boxY = textY - padding;
        const boxWidth = textWidth + padding * 2;
        const boxHeight = textHeight + padding * 2;
        
        if (x >= boxX && x <= boxX + boxWidth && y >= boxY && y <= boxY + boxHeight) {
            return textBox;
        }
    }
    return null;
}

// Check if mouse is over any resize handle
function getResizeHandleAtPosition(x, y, textBox) {
    if (!textBox.boundingBox) return null;
    
    const { corners, handleRadius } = textBox.boundingBox;
    
    for (const corner of corners) {
        const distance = Math.sqrt(Math.pow(x - corner.x, 2) + Math.pow(y - corner.y, 2));
        if (distance <= handleRadius) {
            return corner.name;
        }
    }
    
    return null;
}

// Canvas mouse move handler
canvas.addEventListener('mousemove', (e) => {
    if (!currentImage) return;
    
    const pos = getCanvasMousePos(e);
    
    if (isDragging && selectedTextBox) {
        // Update text position
        const deltaX = pos.x - dragStartX;
        const deltaY = pos.y - dragStartY;
        
        selectedTextBox.x += (deltaX / canvas.width) * 100;
        selectedTextBox.y += (deltaY / canvas.height) * 100;
        
        dragStartX = pos.x;
        dragStartY = pos.y;
        
        updateMeme();
        canvas.style.cursor = 'move';
    } else if (isResizing && selectedTextBox) {
        // Calculate distance from original position
        const deltaX = Math.abs(pos.x - dragStartX);
        const deltaY = Math.abs(pos.y - dragStartY);
        const delta = Math.max(deltaX, deltaY);
        
        // Determine if we're increasing or decreasing size
        // If moving away from start = increase, moving toward start = decrease
        const direction = (pos.x < dragStartX && pos.y < dragStartY) ? -1 : 1;
        
        const newSize = Math.max(20, resizeStartSize + (delta * direction * 0.5));
        
        selectedTextBox.size = newSize;
        selectedTextBox.borderWidth = Math.max(3, Math.floor(newSize / 30));
        
        updateMeme();
        canvas.style.cursor = 'nwse-resize';
    } else {
        // Check for hover
        const hoveredText = getTextBoxAtPosition(pos.x, pos.y);
        
        if (hoveredText) {
            const resizeHandle = getResizeHandleAtPosition(pos.x, pos.y, hoveredText);
            
            if (resizeHandle) {
                canvas.style.cursor = 'nwse-resize';
            } else {
                canvas.style.cursor = 'move';
            }
            
            if (selectedTextBox !== hoveredText) {
                selectedTextBox = hoveredText;
                updateMeme();
            }
        } else {
            canvas.style.cursor = 'default';
            if (selectedTextBox) {
                selectedTextBox = null;
                updateMeme();
            }
        }
    }
});

// Canvas mouse down handler
canvas.addEventListener('mousedown', (e) => {
    if (!currentImage) return;
    
    const pos = getCanvasMousePos(e);
    const clickedText = getTextBoxAtPosition(pos.x, pos.y);
    
    if (clickedText) {
        selectedTextBox = clickedText;
        
        const resizeHandle = getResizeHandleAtPosition(pos.x, pos.y, clickedText);
        
        if (resizeHandle) {
            isResizing = true;
            dragStartX = pos.x;
            dragStartY = pos.y;
            resizeStartSize = clickedText.size;
        } else {
            isDragging = true;
            dragStartX = pos.x;
            dragStartY = pos.y;
        }
        
        updateMeme();
    }
});

// Canvas mouse up handler
canvas.addEventListener('mouseup', () => {
    isDragging = false;
    isResizing = false;
    canvas.style.cursor = 'default';
});

// Canvas mouse leave handler
canvas.addEventListener('mouseleave', () => {
    isDragging = false;
    isResizing = false;
    canvas.style.cursor = 'default';
});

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
