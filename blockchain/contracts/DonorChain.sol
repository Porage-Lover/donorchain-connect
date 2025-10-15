// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract DonorChain {
    struct Donor {
        string id;
        string name;
        string bloodType;
        string organType;
        uint256 timestamp;
        bool consentGiven;
    }
    
    struct EmergencyInfo {
        string id;
        string allergies;
        string medicalHistory;
        string emergencyContact;
        string bloodType;
    }
    
    mapping(string => Donor) public donors;
    mapping(string => EmergencyInfo) public emergencyRecords;
    
    event DonorRegistered(string id, string name, string bloodType, string organType);
    event EmergencyInfoUpdated(string id);
    
    function registerDonor(
        string memory _id,
        string memory _name,
        string memory _bloodType,
        string memory _organType
    ) public {
        donors[_id] = Donor(_id, _name, _bloodType, _organType, block.timestamp, true);
        emit DonorRegistered(_id, _name, _bloodType, _organType);
    }
    
    function updateEmergencyInfo(
        string memory _id,
        string memory _allergies,
        string memory _medicalHistory,
        string memory _emergencyContact,
        string memory _bloodType
    ) public {
        emergencyRecords[_id] = EmergencyInfo(_id, _allergies, _medicalHistory, _emergencyContact, _bloodType);
        emit EmergencyInfoUpdated(_id);
    }
    
    function getDonorInfo(string memory _id) public view returns (
        string memory name,
        string memory bloodType,
        string memory organType,
        uint256 timestamp,
        bool consentGiven
    ) {
        Donor memory donor = donors[_id];
        return (donor.name, donor.bloodType, donor.organType, donor.timestamp, donor.consentGiven);
    }
    
    function getEmergencyInfo(string memory _id) public view returns (
        string memory allergies,
        string memory medicalHistory,
        string memory emergencyContact,
        string memory bloodType
    ) {
        EmergencyInfo memory info = emergencyRecords[_id];
        return (info.allergies, info.medicalHistory, info.emergencyContact, info.bloodType);
    }
}
