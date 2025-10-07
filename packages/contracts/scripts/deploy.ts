import { ethers } from 'hardhat';

async function main() {
  console.log('Deploying PropertyFactory contract...');

  const [deployer] = await ethers.getSigners();
  console.log('Deploying with account:', deployer.address);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log('Account balance:', ethers.formatEther(balance), 'ETH');

  // Deploy PropertyFactory
  const PropertyFactory = await ethers.getContractFactory('PropertyFactory');
  const propertyFactory = await PropertyFactory.deploy();
  await propertyFactory.waitForDeployment();

  const factoryAddress = await propertyFactory.getAddress();
  console.log('PropertyFactory deployed to:', factoryAddress);

  // Save deployment info
  const deploymentInfo = {
    network: (await ethers.provider.getNetwork()).name,
    chainId: (await ethers.provider.getNetwork()).chainId,
    factoryAddress: factoryAddress,
    deployer: deployer.address,
    timestamp: new Date().toISOString(),
  };

  console.log('\nDeployment Info:', JSON.stringify(deploymentInfo, null, 2));

  // Example: Create a property token
  console.log('\nCreating example property token...');

  const tx = await propertyFactory.createPropertyToken(
    'Luxury Apartment NYC',
    'LANYC',
    'prop-001',
    ethers.parseEther('1000'), // 1000 ETH property value
    10000, // 10,000 tokens
    ethers.parseEther('0.1') // 0.1 ETH per token
  );

  const receipt = await tx.wait();
  console.log('Property token created! Transaction hash:', receipt?.hash);

  // Get the created token address
  const tokenAddress = await propertyFactory.getPropertyToken('prop-001');
  console.log('Property Token deployed to:', tokenAddress);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
