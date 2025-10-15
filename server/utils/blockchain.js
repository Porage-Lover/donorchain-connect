const Web3 = require("web3");
const fs = require("fs");
const path = require("path");
const config = require("../config/config");

// Connect to local Ganache blockchain
const web3 = new Web3(config.blockchainProvider);

// Get contract ABI and address
let contractAbi, contractAddress;
try {
  const contractJson = JSON.parse(
    fs.readFileSync(
      path.resolve(
        __dirname,
        "../../blockchain/build/contracts/DonorChain.json"
      )
    )
  );
  contractAbi = contractJson.abi;

  const addressFile = JSON.parse(
    fs.readFileSync(
      path.resolve(__dirname, "../../blockchain/contract-address.json")
    )
  );
  contractAddress = addressFile.address;
} catch (error) {
  console.error("Error loading contract data:", error);
}

// Initialize contract instance
let donorChainContract;
try {
  if (contractAbi && contractAddress) {
    donorChainContract = new web3.eth.Contract(contractAbi, contractAddress);
  }
} catch (error) {
  console.error("Error initializing contract:", error);
}

// Register donor on blockchain
exports.registerDonor = async (id, name, bloodType, organType) => {
  try {
    if (!donorChainContract) {
      throw new Error("Contract not initialized");
    }

    const accounts = await web3.eth.getAccounts();
    const result = await donorChainContract.methods
      .registerDonor(id, name, bloodType, organType)
      .send({ from: accounts[0], gas: 1000000 });

    return result.transactionHash;
  } catch (error) {
    console.error("Error registering donor on blockchain:", error);
    throw error;
  }
};

// Update emergency info on blockchain
exports.updateEmergencyInfo = async (
  id,
  allergies,
  medicalHistory,
  emergencyContact,
  bloodType
) => {
  try {
    if (!donorChainContract) {
      throw new Error("Contract not initialized");
    }

    const accounts = await web3.eth.getAccounts();
    const result = await donorChainContract.methods
      .updateEmergencyInfo(
        id,
        allergies,
        medicalHistory,
        emergencyContact,
        bloodType
      )
      .send({ from: accounts[0], gas: 1000000 });

    return result.transactionHash;
  } catch (error) {
    console.error("Error updating emergency info on blockchain:", error);
    throw error;
  }
};

// Get donor info from blockchain
exports.getDonorInfo = async (id) => {
  try {
    if (!donorChainContract) {
      throw new Error("Contract not initialized");
    }

    const result = await donorChainContract.methods.getDonorInfo(id).call();

    return {
      name: result.name,
      bloodType: result.bloodType,
      organType: result.organType,
      timestamp: result.timestamp,
      consentGiven: result.consentGiven,
    };
  } catch (error) {
    console.error("Error getting donor info from blockchain:", error);
    throw error;
  }
};

// Get emergency info from blockchain
exports.getEmergencyInfo = async (id) => {
  try {
    if (!donorChainContract) {
      throw new Error("Contract not initialized");
    }

    const result = await donorChainContract.methods.getEmergencyInfo(id).call();

    return {
      allergies: result.allergies,
      medicalHistory: result.medicalHistory,
      emergencyContact: result.emergencyContact,
      bloodType: result.bloodType,
    };
  } catch (error) {
    console.error("Error getting emergency info from blockchain:", error);
    throw error;
  }
};
