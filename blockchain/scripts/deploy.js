const hre = require("hardhat");

async function main() {
  const Savings = await hre.ethers.getContractFactory("Savings");
  const savings = await Savings.deploy();

  await savings.waitForDeployment();

  console.log("Contract deployed to:", savings.target);
}

main();