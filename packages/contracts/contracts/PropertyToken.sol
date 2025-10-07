// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

/**
 * @title PropertyToken
 * @dev ERC20 token representing fractional ownership of a real estate property
 */
contract PropertyToken is ERC20, Ownable, Pausable, ReentrancyGuard {
    // Property details
    string public propertyId;
    uint256 public propertyValue;
    uint256 public pricePerToken;

    // Token supply limits
    uint256 public immutable maxSupply;

    // Tracking
    mapping(address => uint256) public purchaseHistory;

    // Events
    event TokensPurchased(address indexed buyer, uint256 amount, uint256 totalCost);
    event TokensTransferred(address indexed from, address indexed to, uint256 amount);
    event PropertyDetailsUpdated(string propertyId, uint256 propertyValue);

    /**
     * @dev Constructor to initialize the property token
     * @param name_ Token name (e.g., "Property NYC Downtown")
     * @param symbol_ Token symbol (e.g., "PNYC")
     * @param propertyId_ Unique identifier for the property
     * @param propertyValue_ Total value of the property in wei
     * @param maxSupply_ Maximum token supply (total shares)
     * @param pricePerToken_ Price per token in wei
     */
    constructor(
        string memory name_,
        string memory symbol_,
        string memory propertyId_,
        uint256 propertyValue_,
        uint256 maxSupply_,
        uint256 pricePerToken_
    ) ERC20(name_, symbol_) Ownable(msg.sender) {
        require(maxSupply_ > 0, "Max supply must be greater than 0");
        require(pricePerToken_ > 0, "Price per token must be greater than 0");
        require(propertyValue_ > 0, "Property value must be greater than 0");

        propertyId = propertyId_;
        propertyValue = propertyValue_;
        maxSupply = maxSupply_;
        pricePerToken = pricePerToken_;

        // Mint initial supply to contract owner for distribution
        _mint(owner(), maxSupply_);
    }

    /**
     * @dev Purchase tokens by sending ETH
     * @param amount Number of tokens to purchase
     */
    function buyTokens(uint256 amount) external payable whenNotPaused nonReentrant {
        require(amount > 0, "Amount must be greater than 0");
        require(balanceOf(owner()) >= amount, "Not enough tokens available");

        uint256 totalCost = amount * pricePerToken;
        require(msg.value >= totalCost, "Insufficient payment");

        // Transfer tokens from owner to buyer
        _transfer(owner(), msg.sender, amount);

        // Track purchase
        purchaseHistory[msg.sender] += amount;

        // Refund excess payment
        if (msg.value > totalCost) {
            payable(msg.sender).transfer(msg.value - totalCost);
        }

        emit TokensPurchased(msg.sender, amount, totalCost);
    }

    /**
     * @dev Override transfer to emit custom event
     */
    function transfer(address to, uint256 amount) public override returns (bool) {
        bool success = super.transfer(to, amount);
        if (success) {
            emit TokensTransferred(msg.sender, to, amount);
        }
        return success;
    }

    /**
     * @dev Override transferFrom to emit custom event
     */
    function transferFrom(address from, address to, uint256 amount) public override returns (bool) {
        bool success = super.transferFrom(from, to, amount);
        if (success) {
            emit TokensTransferred(from, to, amount);
        }
        return success;
    }

    /**
     * @dev Update property details (only owner)
     * @param newPropertyValue New property value
     */
    function updatePropertyDetails(uint256 newPropertyValue) external onlyOwner {
        require(newPropertyValue > 0, "Property value must be greater than 0");
        propertyValue = newPropertyValue;
        emit PropertyDetailsUpdated(propertyId, newPropertyValue);
    }

    /**
     * @dev Update price per token (only owner)
     * @param newPrice New price per token
     */
    function updatePricePerToken(uint256 newPrice) external onlyOwner {
        require(newPrice > 0, "Price must be greater than 0");
        pricePerToken = newPrice;
    }

    /**
     * @dev Pause token transfers (only owner)
     */
    function pause() external onlyOwner {
        _pause();
    }

    /**
     * @dev Unpause token transfers (only owner)
     */
    function unpause() external onlyOwner {
        _unpause();
    }

    /**
     * @dev Withdraw contract balance (only owner)
     */
    function withdraw() external onlyOwner nonReentrant {
        uint256 balance = address(this).balance;
        require(balance > 0, "No funds to withdraw");
        payable(owner()).transfer(balance);
    }

    /**
     * @dev Get available tokens for sale
     */
    function availableTokens() external view returns (uint256) {
        return balanceOf(owner());
    }

    /**
     * @dev Calculate purchase cost
     * @param amount Number of tokens
     */
    function calculateCost(uint256 amount) external view returns (uint256) {
        return amount * pricePerToken;
    }
}
