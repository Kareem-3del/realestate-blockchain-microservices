// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./PropertyToken.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title PropertyFactory
 * @dev Factory contract for creating and managing PropertyToken contracts
 */
contract PropertyFactory is Ownable {
    // Mapping of property ID to token contract address
    mapping(string => address) public propertyTokens;

    // Array of all created token addresses
    address[] public allPropertyTokens;

    // Events
    event PropertyTokenCreated(
        string indexed propertyId,
        address indexed tokenAddress,
        string name,
        string symbol,
        uint256 maxSupply,
        uint256 pricePerToken
    );

    constructor() Ownable(msg.sender) {}

    /**
     * @dev Create a new property token
     * @param name Token name
     * @param symbol Token symbol
     * @param propertyId Unique property identifier
     * @param propertyValue Total property value
     * @param maxSupply Maximum token supply
     * @param pricePerToken Price per token
     * @return tokenAddress Address of the created token contract
     */
    function createPropertyToken(
        string memory name,
        string memory symbol,
        string memory propertyId,
        uint256 propertyValue,
        uint256 maxSupply,
        uint256 pricePerToken
    ) external onlyOwner returns (address tokenAddress) {
        require(propertyTokens[propertyId] == address(0), "Property token already exists");
        require(bytes(propertyId).length > 0, "Property ID cannot be empty");

        // Deploy new PropertyToken contract
        PropertyToken newToken = new PropertyToken(
            name,
            symbol,
            propertyId,
            propertyValue,
            maxSupply,
            pricePerToken
        );

        tokenAddress = address(newToken);

        // Store the token address
        propertyTokens[propertyId] = tokenAddress;
        allPropertyTokens.push(tokenAddress);

        // Transfer ownership to the factory owner
        newToken.transferOwnership(owner());

        emit PropertyTokenCreated(
            propertyId,
            tokenAddress,
            name,
            symbol,
            maxSupply,
            pricePerToken
        );

        return tokenAddress;
    }

    /**
     * @dev Get token address for a property
     * @param propertyId Property identifier
     * @return Token contract address
     */
    function getPropertyToken(string memory propertyId) external view returns (address) {
        return propertyTokens[propertyId];
    }

    /**
     * @dev Get total number of property tokens created
     */
    function getPropertyTokenCount() external view returns (uint256) {
        return allPropertyTokens.length;
    }

    /**
     * @dev Get all property token addresses
     */
    function getAllPropertyTokens() external view returns (address[] memory) {
        return allPropertyTokens;
    }

    /**
     * @dev Check if property token exists
     * @param propertyId Property identifier
     */
    function propertyTokenExists(string memory propertyId) external view returns (bool) {
        return propertyTokens[propertyId] != address(0);
    }
}
