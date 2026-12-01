// ======================================
// 1. GET HTML ELEMENTS
// ======================================

const imageUpload = document.getElementById("imageUpload");
const canvas = document.getElementById("portraitCanvas");
const message = document.getElementById("message");
const generateButton = document.getElementById("generateButton");

const ctx = canvas.getContext("2d");


// ======================================
// 2. SET CANVAS SIZE
// ======================================

canvas.width = 600;
canvas.height = 450;


// ======================================
// 3. STORE VARIABLES
// ======================================

let uploadedImage = null;
let particles = [];
let animationId = null;

let mouse = {
    x: -1000,
    y: -1000
};


// ======================================
// 4. UPLOAD PHOTOGRAPH
// ======================================

imageUpload.addEventListener("change", function(event) {

    const file = event.target.files[0];

    if (!file) {
        return;
    }

    if (!file.type.startsWith("image/")) {
        alert("Please select a valid image!");
        return;
    }

    const image = new Image();

    image.onload = function() {

        uploadedImage = image;

        // Stop previous animation
        if (animationId !== null) {
            cancelAnimationFrame(animationId);
            animationId = null;
        }

        particles = [];

        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Display uploaded photograph
        ctx.drawImage(
            image,
            0,
            0,
            canvas.width,
            canvas.height
        );

        // Hide placeholder message
        message.style.display = "none";

        console.log("Image uploaded successfully!");

        // Release temporary image URL
        URL.revokeObjectURL(image.src);

    };

    image.onerror = function() {
        alert("Unable to load this photograph.");
    };

    image.src = URL.createObjectURL(file);

});


// ======================================
// 5. GENERATE PARTICLES
// ======================================

generateButton.addEventListener("click", function() {

    if (!uploadedImage) {
        alert("Please upload a photograph first!");
        return;
    }

    // Stop previous animation
    if (animationId !== null) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }

    // Draw photograph temporarily
    ctx.drawImage(
        uploadedImage,
        0,
        0,
        canvas.width,
        canvas.height
    );

    // Get image pixel information
    const imageData = ctx.getImageData(
        0,
        0,
        canvas.width,
        canvas.height
    );

    const pixels = imageData.data;

    // Reset particles
    particles = [];

    // Particle spacing
    const spacing = 5;

    // Read image pixels
    for (let y = 0; y < canvas.height; y += spacing) {

        for (let x = 0; x < canvas.width; x += spacing) {

            const index = (y * canvas.width + x) * 4;

            // Extract RGB values
            const red = pixels[index];
            const green = pixels[index + 1];
            const blue = pixels[index + 2];
            const alpha = pixels[index + 3];

            // Create particles
            if (alpha > 100) {

                particles.push({

                    x: x,
                    y: y,

                    originalX: x,
                    originalY: y,

                    // Correct original image colours
                    color: `rgb(${red}, ${green}, ${blue})`,

                    size: 2,

                    angle: Math.random() * Math.PI * 2

                });

            }

        }

    }

    console.log("Total particles:", particles.length);

    // Start particle animation
    animateParticles();

});


// ======================================
// 6. ANIMATE PARTICLES
// ======================================

function animateParticles() {

    // Clear previous frame
    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    // Loop through particles
    particles.forEach(function(particle) {

        // Natural particle movement
        const movement = Math.sin(
            Date.now() * 0.002 + particle.angle
        ) * 1.5;

        let x = particle.originalX + movement;
        let y = particle.originalY + movement;

        // ==================================
        // 7. MOUSE INTERACTION
        // ==================================

        const dx = x - mouse.x;
        const dy = y - mouse.y;

        const distance = Math.sqrt(
            dx * dx + dy * dy
        );

        const radius = 100;

        // Push particles away from mouse
        if (distance < radius && distance > 0) {

            const force = (radius - distance) / radius;

            x += (dx / distance) * force * 35;
            y += (dy / distance) * force * 35;

        }

        // ==================================
        // 8. DRAW PARTICLES
        // ==================================

        ctx.beginPath();

        ctx.fillStyle = particle.color;

        // Glow effect
        ctx.shadowBlur = 12;
        ctx.shadowColor = particle.color;

        // Draw circular particles
        ctx.arc(
            x,
            y,
            particle.size,
            0,
            Math.PI * 2
        );

        ctx.fill();

    });

    // Reset glow
    ctx.shadowBlur = 0;

    // Repeat animation
    animationId = requestAnimationFrame(animateParticles);

}


// ======================================
// 9. MOUSE AND TOUCH INTERACTION
// ======================================

function updatePointer(event) {

    const rect = canvas.getBoundingClientRect();

    mouse.x =
        (event.clientX - rect.left) *
        canvas.width / rect.width;

    mouse.y =
        (event.clientY - rect.top) *
        canvas.height / rect.height;

}

// Mouse movement and finger movement
canvas.addEventListener("pointerdown", updatePointer);

canvas.addEventListener("pointermove", updatePointer);


// ======================================
// 10. RESET POINTER POSITION
// ======================================

function resetPointer() {

    mouse.x = -1000;
    mouse.y = -1000;

}

canvas.addEventListener("pointerleave", resetPointer);
canvas.addEventListener("pointerup", resetPointer);
canvas.addEventListener("pointercancel", resetPointer);