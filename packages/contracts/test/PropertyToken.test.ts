import { expect } from 'chai';
import { ethers } from 'hardhat';
import { PropertyToken } from '../typechain-types';
import { SignerWithAddress } from '@nomicfoundation/hardhat-ethers/signers';

describe('PropertyToken', function () {
  let propertyToken: PropertyToken;
  let owner: SignerWithAddress;
  let buyer: SignerWithAddress;
  let addr2: SignerWithAddress;

  const TOKEN_NAME = 'Property NYC';
  const TOKEN_SYMBOL = 'PNYC';
  const PROPERTY_ID = 'prop-001';
  const PROPERTY_VALUE = ethers.parseEther('1000');
  const MAX_SUPPLY = 10000n;
  const PRICE_PER_TOKEN = ethers.parseEther('0.1');

  beforeEach(async function () {
    [owner, buyer, addr2] = await ethers.getSigners();

    const PropertyTokenFactory = await ethers.getContractFactory('PropertyToken');
    propertyToken = await PropertyTokenFactory.deploy(
      TOKEN_NAME,
      TOKEN_SYMBOL,
      PROPERTY_ID,
      PROPERTY_VALUE,
      MAX_SUPPLY,
      PRICE_PER_TOKEN
    );
    await propertyToken.waitForDeployment();
  });

  describe('Deployment', function () {
    it('Should set the correct token details', async function () {
      expect(await propertyToken.name()).to.equal(TOKEN_NAME);
      expect(await propertyToken.symbol()).to.equal(TOKEN_SYMBOL);
      expect(await propertyToken.propertyId()).to.equal(PROPERTY_ID);
      expect(await propertyToken.propertyValue()).to.equal(PROPERTY_VALUE);
      expect(await propertyToken.maxSupply()).to.equal(MAX_SUPPLY);
      expect(await propertyToken.pricePerToken()).to.equal(PRICE_PER_TOKEN);
    });

    it('Should mint initial supply to owner', async function () {
      const ownerBalance = await propertyToken.balanceOf(owner.address);
      expect(ownerBalance).to.equal(MAX_SUPPLY);
    });

    it('Should set the correct owner', async function () {
      expect(await propertyToken.owner()).to.equal(owner.address);
    });
  });

  describe('Token Purchase', function () {
    it('Should allow users to buy tokens with correct payment', async function () {
      const tokenAmount = 100n;
      const totalCost = tokenAmount * PRICE_PER_TOKEN;

      await expect(
        propertyToken.connect(buyer).buyTokens(tokenAmount, { value: totalCost })
      )
        .to.emit(propertyToken, 'TokensPurchased')
        .withArgs(buyer.address, tokenAmount, totalCost);

      expect(await propertyToken.balanceOf(buyer.address)).to.equal(tokenAmount);
    });

    it('Should revert if payment is insufficient', async function () {
      const tokenAmount = 100n;
      const insufficientPayment = ethers.parseEther('5');

      await expect(
        propertyToken.connect(buyer).buyTokens(tokenAmount, { value: insufficientPayment })
      ).to.be.revertedWith('Insufficient payment');
    });

    it('Should refund excess payment', async function () {
      const tokenAmount = 100n;
      const totalCost = tokenAmount * PRICE_PER_TOKEN;
      const excessPayment = totalCost + ethers.parseEther('1');

      const initialBalance = await ethers.provider.getBalance(buyer.address);
      const tx = await propertyToken
        .connect(buyer)
        .buyTokens(tokenAmount, { value: excessPayment });
      const receipt = await tx.wait();

      const gasUsed = receipt!.gasUsed * receipt!.gasPrice;
      const finalBalance = await ethers.provider.getBalance(buyer.address);

      expect(initialBalance - finalBalance).to.be.closeTo(totalCost + gasUsed, ethers.parseEther('0.001'));
    });

    it('Should track purchase history', async function () {
      const tokenAmount = 100n;
      const totalCost = tokenAmount * PRICE_PER_TOKEN;

      await propertyToken.connect(buyer).buyTokens(tokenAmount, { value: totalCost });

      expect(await propertyToken.purchaseHistory(buyer.address)).to.equal(tokenAmount);
    });
  });

  describe('Token Transfer', function () {
    it('Should transfer tokens between accounts', async function () {
      const tokenAmount = 100n;

      await propertyToken.transfer(buyer.address, tokenAmount);

      expect(await propertyToken.balanceOf(buyer.address)).to.equal(tokenAmount);
      expect(await propertyToken.balanceOf(owner.address)).to.equal(MAX_SUPPLY - tokenAmount);
    });

    it('Should emit TokensTransferred event', async function () {
      const tokenAmount = 100n;

      await expect(propertyToken.transfer(buyer.address, tokenAmount))
        .to.emit(propertyToken, 'TokensTransferred')
        .withArgs(owner.address, buyer.address, tokenAmount);
    });
  });

  describe('Admin Functions', function () {
    it('Should allow owner to update property details', async function () {
      const newValue = ethers.parseEther('2000');

      await expect(propertyToken.updatePropertyDetails(newValue))
        .to.emit(propertyToken, 'PropertyDetailsUpdated')
        .withArgs(PROPERTY_ID, newValue);

      expect(await propertyToken.propertyValue()).to.equal(newValue);
    });

    it('Should allow owner to update price per token', async function () {
      const newPrice = ethers.parseEther('0.2');

      await propertyToken.updatePricePerToken(newPrice);

      expect(await propertyToken.pricePerToken()).to.equal(newPrice);
    });

    it('Should allow owner to pause transfers', async function () {
      await propertyToken.pause();

      const tokenAmount = 100n;
      const totalCost = tokenAmount * PRICE_PER_TOKEN;

      await expect(
        propertyToken.connect(buyer).buyTokens(tokenAmount, { value: totalCost })
      ).to.be.revertedWithCustomError(propertyToken, 'EnforcedPause');
    });

    it('Should not allow non-owner to pause', async function () {
      await expect(propertyToken.connect(buyer).pause()).to.be.revertedWithCustomError(
        propertyToken,
        'OwnableUnauthorizedAccount'
      );
    });

    it('Should allow owner to withdraw funds', async function () {
      const tokenAmount = 100n;
      const totalCost = tokenAmount * PRICE_PER_TOKEN;

      await propertyToken.connect(buyer).buyTokens(tokenAmount, { value: totalCost });

      const initialBalance = await ethers.provider.getBalance(owner.address);
      const tx = await propertyToken.withdraw();
      const receipt = await tx.wait();
      const gasUsed = receipt!.gasUsed * receipt!.gasPrice;

      const finalBalance = await ethers.provider.getBalance(owner.address);

      expect(finalBalance - initialBalance).to.be.closeTo(
        totalCost - gasUsed,
        ethers.parseEther('0.001')
      );
    });
  });

  describe('View Functions', function () {
    it('Should return correct available tokens', async function () {
      const available = await propertyToken.availableTokens();
      expect(available).to.equal(MAX_SUPPLY);
    });

    it('Should calculate cost correctly', async function () {
      const tokenAmount = 100n;
      const expectedCost = tokenAmount * PRICE_PER_TOKEN;

      expect(await propertyToken.calculateCost(tokenAmount)).to.equal(expectedCost);
    });
  });
});
