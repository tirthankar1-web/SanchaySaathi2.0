import { ethers } from "https://cdn.jsdelivr.net/npm/ethers@6.7.0/+esm";

const contractAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

const abi = [
  "function deposit() payable",
  "function withdraw(uint256 amount)",
  "function getBalance() view returns (uint256)"
];

export async function getContract() {
  const provider = new ethers.BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();
  return new ethers.Contract(contractAddress, abi, signer);
}