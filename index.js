// Initialize Ethers and Web3 functionality
let provider;
let signer;
let userAddress = null;

const connectState = document.getElementById('connectState');
const connectBtn = document.getElementById('connectWalletBtn');

const walletInfo = document.getElementById('walletInfo');
const walletAddressDisplay = document.getElementById('walletAddress');
const ethBalanceDisplay = document.getElementById('ethBalance');
const disconnectBtn = document.getElementById('disconnectWalletBtn');

const sendCryptoContainer = document.getElementById('sendCryptoForm');
const sendEthForm = document.getElementById('sendEthForm');
const sendEthBtn = document.getElementById('sendEthBtn');

// Helper to format Ethereum address natively
function formatAddress(address) {
    if(!address) return "";
    return address.substring(0, 6) + '...' + address.substring(address.length - 4);
}

// Update UI with wallet info
async function updateWalletInfo() {
    if (!signer) return;
    
    try {
        userAddress = await signer.getAddress();
        const balance = await provider.getBalance(userAddress);
        // Using window.ethers since it's loaded via CDN
        const ethBalance = window.ethers.utils.formatEther(balance);
        
        if (walletAddressDisplay) walletAddressDisplay.innerText = formatAddress(userAddress);
        if (ethBalanceDisplay) ethBalanceDisplay.innerText = parseFloat(ethBalance).toFixed(4);
        
        // Toggle view
        if(connectState) connectState.style.display = 'none';
        if(walletInfo) walletInfo.style.display = 'block';
        if(sendCryptoContainer) sendCryptoContainer.style.display = 'block';
    } catch (err) {
        console.error("Error fetching wallet info:", err);
    }
}

// Connect Wallet handler
async function connectWallet() {
    // Check if MetaMask or any EIP-1193 provider exists
    if (typeof window.ethereum !== 'undefined') {
        try {
            // Request account access
            await window.ethereum.request({ method: 'eth_requestAccounts' });
            
            // Connect to the provider
            provider = new window.ethers.providers.Web3Provider(window.ethereum);
            signer = provider.getSigner();
            
            // Set flag
            localStorage.setItem('isWalletConnected', 'true');
            
            await updateWalletInfo();
            
            // Listen for account changes
            window.ethereum.on('accountsChanged', (accounts) => {
                if (accounts.length > 0) {
                    signer = provider.getSigner();
                    updateWalletInfo();
                } else {
                    // Disconnected
                    location.reload();
                }
            });

            // Listen for chain changes to avoid weird state issues
            window.ethereum.on('chainChanged', () => {
                window.location.reload();
            });

        } catch (error) {
            console.error("User denied account access or error occurred", error);
            alert("Failed to connect wallet. Please try again.");
        }
    } else {
        alert('Please install MetaMask or another Web3 wallet!');
    }
}

// Attach event listener for connect button
if(connectBtn) {
    connectBtn.addEventListener('click', connectWallet);
}

// Disconnect Wallet handler
async function disconnectWallet() {
    if (typeof window.ethereum !== 'undefined') {
        try {
            await window.ethereum.request({
                method: "wallet_revokePermissions",
                params: [{ eth_accounts: {} }]
            });
        } catch (error) {
            console.error("Error revoking permissions", error);
        }
    }

    provider = null;
    signer = null;
    userAddress = null;
    
    // Clear flag
    localStorage.removeItem('isWalletConnected');
    
    // Revert UI to initial connect CTA
    if(connectState) connectState.style.display = 'block';
    if(walletInfo) walletInfo.style.display = 'none';
    if(sendCryptoContainer) sendCryptoContainer.style.display = 'none';
}

if(disconnectBtn) {
    disconnectBtn.addEventListener('click', disconnectWallet);
}

// Check if already connected on load
window.addEventListener('load', async () => {
    // Only auto-connect if the user didn't explicitly disconnect
    if (typeof window.ethereum !== 'undefined' && localStorage.getItem('isWalletConnected') === 'true') {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
            provider = new window.ethers.providers.Web3Provider(window.ethereum);
            signer = provider.getSigner();
            updateWalletInfo();
        }
    }
});

// Handle Send Transaction
if(sendEthForm) {
    sendEthForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        if (!signer) {
            alert("Please connect your wallet first.");
            return;
        }

        const recipient = document.getElementById('recipientAddress').value;
        const amount = document.getElementById('sendAmount').value;
        
        try {
            sendEthBtn.innerText = 'Sending...';
            sendEthBtn.disabled = true;
            
            // Parse amount to Wei
            const parsedAmount = window.ethers.utils.parseEther(amount.toString());
            
            // Send transaction
            const tx = await signer.sendTransaction({
                to: recipient,
                value: parsedAmount
            });
            
            alert('Transaction submitted! Waiting for confirmation...');
            
            // Wait for mining
            await tx.wait();
            
            alert('Transaction confirmed successfully!');
            
            // Update balance
            await updateWalletInfo();
            
            // Clear form fields
            sendEthForm.reset();
        } catch (error) {
            console.error("Transaction failed", error);
            alert("Transaction failed: " + (error.reason || error.message || "Unknown error"));
        } finally {
            sendEthBtn.innerText = 'Send Transaction';
            sendEthBtn.disabled = false;
        }
    });
}