console.log("Email writer extension loaded");

function getEmailContent() {
const selectors = [
        '.h7', // Gmail compose toolbar
        '.a3s.ail', // Outlook compose toolbar
        'gmail_quote',
        '.gU.Up',
        '[role="presentation"]'
    ];
    for (const selector of selectors) {
        const content = document.querySelector(selector);   
        if (content) {
            return content.innerText.trim();
        }
        return "";
    }
}

function createAIButton() {
    const button = document.createElement('div');
    button.className = 'T-J J-J5-Ji aoO v7 T-I-atl L3';
    button.style.marginRight = '8px';
    button.innerHTML = 'AI Reply';
    button.setAttribute('role', 'button');
    button.setAttribute('data-tooltip', 'Generate AI Reply');
    return button;
}
function findComposeToolbar() {
const selectors = [
        '.aDh', // Gmail compose toolbar
        '.btC', // Outlook compose toolbar
        '[role="dialog"]',
        '.gU.Up'
    ];
    for (const selector of selectors) {
        const toolbar = document.querySelector(selector);   
        if (toolbar) return toolbar;
    }
}
function injectButton() {
    const existingButton = document.querySelector('.ai-reply-button'); // Fixed: was getQuerySelector
    if (existingButton) existingButton.remove();

    const toolbar = findComposeToolbar();
    if (!toolbar) {
        console.log("Toolbar not found, retrying...");
        return; // Fixed: added semicolon
    }

    console.log("Toolbar found, creating button...");
    
    const button = createAIButton();
    button.classList.add('ai-reply-button');

    button.addEventListener('click', async() => {
        try {
            button.innerHTML = 'Generating...';
            button.disabled = true;

            const emailContent = getEmailContent();
            const response = await fetch("http://localhost:8080/api/email/generate", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    emailContent: emailContent,
                    tone: "professional"
                })
            });
            
            if (!response.ok) throw new Error("Api call failed");

            const generatedReply = await response.text();
            const composeBox = document.querySelector('[role="textbox"][g_editable="true"]');

            if (composeBox) {
                composeBox.focus();
                document.execCommand('insertText', false, generatedReply);
            } else {
                console.log("Compose box not found");
            }
        } catch (error) {
            console.error(error);
            alert("Failed to generate AI reply. Please try again.");
        } finally {
            button.innerHTML = 'AI Reply';
            button.disabled = false;
        }
    });

    toolbar.insertBefore(button, toolbar.firstChild);
}

const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
        const addedNodes = Array.from(mutation.addedNodes);

        const hasComposeElements = addedNodes.some(node => {
            if (node.nodeType === Node.ELEMENT_NODE) {
                return (
                    node.matches('.aDh, .btC, [role="dialog"]') ||
                    node.querySelector('.aDh, .btC, [role="dialog"]')
                );
            }
            return false; // ensure the arrow function always returns a boolean
        });

        if (hasComposeElements) {
            console.log("Compose element detected, injecting button...");
            setTimeout(injectButton, 1000);
        }
    }
}); // This closing parenthesis was missing

observer.observe(document.body, { childList: true, subtree: true });