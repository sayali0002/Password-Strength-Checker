const passwordInput = document.getElementById("password");
const strengthText = document.getElementById("strengthText");
const strengthBar = document.getElementById("strengthBar");
const scoreText = document.getElementById("scoreText");
const suggestionList = document.getElementById("suggestionList");

// Common passwords and weak patterns
const commonPasswords = [
    "password", "password123", "123456",
    "12345678", "qwerty", "admin",
    "letmein", "welcome", "iloveyou",
    "abc123"
];

// Update checklist
function updateCheck(id, valid, message) {
    const element = document.getElementById(id);

    element.textContent =
        (valid ? "✓ " : "✗ ") + message;

    element.classList.toggle("valid", valid);
}

// Detect common predictable patterns
function hasWeakPattern(password) {
    const lower = password.toLowerCase();

    const sequences = [
        "123456", "234567", "345678",
        "abcdef", "qwerty", "password",
        "987654", "654321", "asdfgh"
    ];

    const repeated = /(.)\1{2,}/.test(password);

    const sequential = sequences.some(
        pattern => lower.includes(pattern)
    );

    return repeated || sequential;
}

// Analyze password
function checkPassword(password) {

    let score = 0;
    let suggestions = [];

    if (password.length === 0) {
        strengthText.textContent = "No password entered";
        strengthBar.style.width = "0%";
        scoreText.textContent = "0/100";

        [
            "length", "uppercase", "lowercase",
            "number", "special", "pattern"
        ].forEach(id => {
            const element = document.getElementById(id);
            element.classList.remove("valid");
            element.textContent = "✗ " +
                document.getElementById(id).dataset.message;
        });

        suggestionList.innerHTML =
            "<li>Enter a password to start analysis.</li>";

        return;
    }

    // Security checks
    const length = password.length >= 12;
    const uppercase = /[A-Z]/.test(password);
    const lowercase = /[a-z]/.test(password);
    const number = /[0-9]/.test(password);
    const special = /[^A-Za-z0-9]/.test(password);

    const weakPattern = hasWeakPattern(password);

    const common = commonPasswords.includes(
        password.toLowerCase()
    );

    updateCheck("length", length, "At least 12 characters");
    updateCheck("uppercase", uppercase, "Uppercase letter (A-Z)");
    updateCheck("lowercase", lowercase, "Lowercase letter (a-z)");
    updateCheck("number", number, "Number (0-9)");
    updateCheck("special", special, "Special character (!@#$)");
    updateCheck("pattern", !weakPattern,
        "No obvious repeated or sequential patterns");

    // Calculate score
    if (length) score += 25;
    if (uppercase) score += 15;
    if (lowercase) score += 15;
    if (number) score += 15;
    if (special) score += 15;
    if (!weakPattern) score += 15;

    // Penalize common passwords
    if (common) score = 0;

    // Password suggestions
    if (password.length < 12) {
        suggestions.push(
            "Increase your password length to at least 12 characters."
        );
    }

    if (!uppercase) {
        suggestions.push("Include uppercase letters.");
    }

    if (!lowercase) {
        suggestions.push("Include lowercase letters.");
    }

    if (!number) {
        suggestions.push("Include numbers.");
    }

    if (!special) {
        suggestions.push("Include special characters.");
    }

    if (weakPattern) {
        suggestions.push(
            "Avoid repeated characters and predictable sequences."
        );
    }

    if (common) {
        suggestions.push(
            "This is a commonly used password. Choose a completely different one."
        );
    }

    if (suggestions.length === 0) {
        suggestions.push(
            "Good! All basic security checks passed. Consider using a unique password for every account."
        );
    }

    // Determine strength
    let strength;

    if (common || score < 40) {
        strength = "Weak";
    } else if (score < 75) {
        strength = "Medium";
    } else {
        strength = "Strong";
    }

    strengthText.textContent = strength;
    scoreText.textContent = score + "/100";
    strengthBar.style.width = score + "%";

    // Strength bar colors
    if (strength === "Weak") {
        strengthBar.style.background = "#e45b5b";
        strengthText.style.color = "#ff8585";
    } else if (strength === "Medium") {
        strengthBar.style.background = "#e8ae45";
        strengthText.style.color = "#e8ae45";
    } else {
        strengthBar.style.background = "#36cc88";
        strengthText.style.color = "#36cc88";
    }

    // Display suggestions
    suggestionList.innerHTML = "";

    suggestions.forEach(item => {
        const li = document.createElement("li");
        li.textContent = item;
        suggestionList.appendChild(li);
    });
}

// Save checklist messages
[
    ["length", "At least 12 characters"],
    ["uppercase", "Uppercase letter (A-Z)"],
    ["lowercase", "Lowercase letter (a-z)"],
    ["number", "Number (0-9)"],
    ["special", "Special character (!@#$)"],
    ["pattern", "No obvious repeated or sequential patterns"]
].forEach(([id, message]) => {
    document.getElementById(id).dataset.message = message;
});

// Analyze while typing
passwordInput.addEventListener("input", function () {
    checkPassword(passwordInput.value);
});

// Show / Hide password
document.getElementById("togglePassword")
.addEventListener("click", function () {

    if (passwordInput.type === "password") {
        passwordInput.type = "text";
        this.textContent = "Hide";
    } else {
        passwordInput.type = "password";
        this.textContent = "Show";
    }
});

// Password length slider
const passwordLength = document.getElementById("passwordLength");

passwordLength.addEventListener("input", function () {
    document.getElementById("lengthValue").textContent =
        this.value;
});

// Secure random integer using Web Crypto
function randomNumber(max) {
    const array = new Uint32Array(1);
    const limit = Math.floor(4294967296 / max) * max;

    do {
        crypto.getRandomValues(array);
    } while (array[0] >= limit);

    return array[0] % max;
}

// Secure password generator
function generatePassword() {

    const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const lower = "abcdefghijklmnopqrstuvwxyz";
    const numbers = "0123456789";
    const special = "!@#$%^&*()_+-=[]{}?";

    let groups = [];

    if (document.getElementById("genUpper").checked)
        groups.push(upper);

    if (document.getElementById("genLower").checked)
        groups.push(lower);

    if (document.getElementById("genNumber").checked)
        groups.push(numbers);

    if (document.getElementById("genSpecial").checked)
        groups.push(special);

    if (groups.length === 0) {
        alert("Please select at least one character type.");
        return;
    }

    const length = Number(passwordLength.value);

    if (length < groups.length) {
        alert("Increase the length to include all selected types.");
        return;
    }

    let password = [];

    // Ensure at least one character from each selected group
    groups.forEach(group => {
        password.push(group[randomNumber(group.length)]);
    });

    const allCharacters = groups.join("");

    // Fill remaining characters
    while (password.length < length) {
        password.push(
            allCharacters[randomNumber(allCharacters.length)]
        );
    }

    // Securely shuffle the characters
    for (let i = password.length - 1; i > 0; i--) {
        const j = randomNumber(i + 1);

        [password[i], password[j]] =
            [password[j], password[i]];
    }

    const finalPassword = password.join("");

    document.getElementById("generatedPassword").value =
        finalPassword;

    document.getElementById("copyMessage").textContent =
        "Password generated successfully!";
}

// Generate button
document.getElementById("generateBtn")
.addEventListener("click", generatePassword);

// Copy generated password
document.getElementById("copyBtn")
.addEventListener("click", async function () {

    const generated = document.getElementById(
        "generatedPassword"
    );

    if (!generated.value) {
        alert("Please generate a password first.");
        return;
    }

    try {
        await navigator.clipboard.writeText(generated.value);

        document.getElementById("copyMessage").textContent =
            "Password copied successfully!";
    } catch (error) {
        document.getElementById("copyMessage").textContent =
            "Copy unavailable. Select and copy the password manually.";
    }
});